import { useEffect, useRef } from "react";
import * as Cesium from "cesium";
import { esperarRelevo, useCesiumContext } from "../leaflet";

type ThreeDBuildingsLayerProps = {
  layer: {
    service?: {
      url?: string;
      // Atributo do GeoJSON com a altura a extrudar. O upload
      // (api/upload/layer3d) grava "height"; as edificações da Ana servidas
      // em /tiles/edificacoes-jundiai usam "Alt_Atual" (e "EstoqueAlt" para
      // mostrar só o que falta até o CA máximo).
      heightAttribute?: string;
    };
    options?: {
      // Cor sólida escolhida pelo usuário (hex, ex. "#f97316") — sobrepõe o
      // degradê por altura padrão. Útil pra diferenciar camadas sobrepostas
      // (ex.: "hoje" x "CA máximo") e enxergar o potencial construtivo.
      customColor?: string;
    };
  };
};

// Cor por altura: branco (mais baixo do lote carregado) até azul escuro
// (mais alto), interpolação linear em RGB — faz prédios vizinhos de alturas
// diferentes ficarem visualmente distintos em vez de um bloco laranja único.
const LOW_COLOR = { r: 1, g: 1, b: 1 };
const HIGH_COLOR = { r: 0.03, g: 0.19, b: 0.42 }; // ~#08306b

function heightToColor(height: number, min: number, max: number): Cesium.Color {
  const t = max > min ? Cesium.Math.clamp((height - min) / (max - min), 0, 1) : 0.5;
  return new Cesium.Color(
    LOW_COLOR.r + (HIGH_COLOR.r - LOW_COLOR.r) * t,
    LOW_COLOR.g + (HIGH_COLOR.g - LOW_COLOR.g) * t,
    LOW_COLOR.b + (HIGH_COLOR.b - LOW_COLOR.b) * t,
    0.9
  );
}

function applyColors(
  polygonEntities: Cesium.Entity[],
  buildingHeights: Map<string, number>,
  customColor: string | undefined
) {
  const allHeights = Array.from(buildingHeights.values());
  const minHeight = allHeights.length ? Math.min(...allHeights) : 0;
  const maxHeight = allHeights.length ? Math.max(...allHeights) : 0;
  const solidColor = customColor
    ? (Cesium.Color.fromCssColorString(customColor).withAlpha(0.85) as Cesium.Color)
    : null;

  polygonEntities.forEach((entity) => {
    if (!entity.polygon) return;
    const height = buildingHeights.get(entity.id) ?? 12;
    entity.polygon.material = (solidColor ?? heightToColor(height, minHeight, maxHeight)) as any;
  });
}

// Carrega o GeoJSON de edificações (polígono + properties.height, gerado por
// api/upload/layer3d) e extruda cada uma com sua altura real sobre o
// relevo real do terreno — mesma técnica validada nos protótipos v8/v9:
// não usar CLAMP_TO_GROUND (achataria numa altura de referência única e
// "flutua" em terreno inclinado); em vez disso, amostra a altura do
// terreno sob o centro de cada edificação e soma a altura real.
export function Cesium3DBuildingsLayer({ layer }: ThreeDBuildingsLayerProps) {
  const context = useCesiumContext();
  const dataSourceRef = useRef<Cesium.GeoJsonDataSource>();
  const polygonEntitiesRef = useRef<Cesium.Entity[]>([]);
  const buildingHeightsRef = useRef<Map<string, number>>(new Map());
  const url = layer?.service?.url;
  const heightAttribute = layer?.service?.heightAttribute ?? "height";
  const customColor = layer?.options?.customColor;

  useEffect(() => {
    console.log("[Cesium3DBuildingsLayer] effect disparado", { hasContext: !!context, url });
    if (!context || !url) return;
    let cancelled = false;

    Cesium.GeoJsonDataSource.load(url, { clampToGround: false })
      .then(async (dataSource) => {
        console.log("[Cesium3DBuildingsLayer] GeoJSON carregado", { entityCount: dataSource.entities.values.length, cancelled });
        if (cancelled) return;

        const entities = dataSource.entities.values;
        const polygonEntities: Cesium.Entity[] = [];
        const groundSamplePositions: Cesium.Cartographic[] = [];
        const buildingHeights = new Map<string, number>();

        for (const entity of entities) {
          if (!entity.polygon) continue;

          // Sem altura positiva não há o que extrudar: um polígono chato no
          // chão só atrapalharia (ex.: Alt_Atual = 0, ou EstoqueAlt = 0 em
          // prédio que já está no CA máximo).
          const heightProp = (entity.properties as any)?.[heightAttribute];
          const height = heightProp ? Number(heightProp.getValue()) : NaN;
          if (!Number.isFinite(height) || height <= 0) {
            entity.show = false;
            continue;
          }
          buildingHeights.set(entity.id, height);

          entity.polygon.outline = false as any;

          const hierarchy = entity.polygon.hierarchy?.getValue(Cesium.JulianDate.now());
          const positions: Cesium.Cartesian3[] = hierarchy?.positions ?? [];
          if (!positions.length) continue;

          let sumX = 0, sumY = 0, sumZ = 0;
          for (const p of positions) {
            sumX += p.x;
            sumY += p.y;
            sumZ += p.z;
          }
          const centroid = new Cesium.Cartesian3(
            sumX / positions.length,
            sumY / positions.length,
            sumZ / positions.length
          );

          polygonEntities.push(entity);
          groundSamplePositions.push(Cesium.Cartographic.fromCartesian(centroid));
        }

        console.log("[Cesium3DBuildingsLayer] polígonos válidos", { polygonCount: polygonEntities.length, terrainProviderType: context.terrainProvider?.constructor?.name });

        polygonEntitiesRef.current = polygonEntities;
        buildingHeightsRef.current = buildingHeights;
        applyColors(polygonEntities, buildingHeights, customColor);

        try {
          // Camada já ligada ao entrar no 3D: o relevo ainda pode estar a caminho.
          await esperarRelevo(context);
          if (cancelled) return;
          console.time("[Cesium3DBuildingsLayer] sampleTerrainMostDetailed");
          await Cesium.sampleTerrainMostDetailed(context.terrainProvider, groundSamplePositions);
          console.timeEnd("[Cesium3DBuildingsLayer] sampleTerrainMostDetailed");
          let noDataCount = 0;
          polygonEntities.forEach((entity, i) => {
            const groundHeight = groundSamplePositions[i].height ?? 0;
            const buildingHeight = buildingHeights.get(entity.id) ?? 12;
            if (!entity.polygon) return;
            // O DTM self-hosted ainda não cobre o território inteiro (só o
            // patch de teste do pipeline) — fora da área processada, o
            // ctb-tile grava altura ~0 pra pixels sem dado real (nodata),
            // bem abaixo da elevação real de SP (700m+). Nesses casos, usar
            // altura absoluta faria o prédio "afundar" num buraco visual.
            // Detecta isso e cai pro clamp-to-ground (acompanha o que quer
            // que esteja renderizado ali) até essa área ganhar cobertura
            // real de relevo.
            if (Math.abs(groundHeight) < 5) {
              noDataCount++;
              entity.polygon.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND as any;
              entity.polygon.extrudedHeightReference = Cesium.HeightReference.RELATIVE_TO_GROUND as any;
              entity.polygon.extrudedHeight = buildingHeight as any;
            } else {
              entity.polygon.height = groundHeight as any;
              entity.polygon.extrudedHeight = (groundHeight + buildingHeight) as any;
            }
          });
          console.log("[Cesium3DBuildingsLayer] alturas aplicadas", {
            total: polygonEntities.length,
            semCoberturaReal: noDataCount,
          });
        } catch (err) {
          console.error("[Cesium3DBuildingsLayer] Falha ao amostrar o terreno sob as edificações 3D, usando CLAMP_TO_GROUND:", err);
          polygonEntities.forEach((entity) => {
            if (!entity.polygon) return;
            entity.polygon.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND as any;
            entity.polygon.extrudedHeightReference = Cesium.HeightReference.RELATIVE_TO_GROUND as any;
            entity.polygon.extrudedHeight = (buildingHeights.get(entity.id) ?? 12) as any;
          });
        }

        if (cancelled) {
          console.log("[Cesium3DBuildingsLayer] cancelado antes de adicionar ao mapa");
          dataSource.entities.removeAll();
          return;
        }

        context.dataSources.add(dataSource);
        dataSourceRef.current = dataSource;
        console.log("[Cesium3DBuildingsLayer] dataSource adicionado ao viewer com sucesso", { dataSourcesLength: context.dataSources.length });
      })
      .catch((err) => {
        console.error("[Cesium3DBuildingsLayer] Falha ao carregar edificações 3D:", err);
      });

    return () => {
      cancelled = true;
      if (dataSourceRef.current) {
        context.dataSources.remove(dataSourceRef.current, true);
        dataSourceRef.current = undefined;
      }
      polygonEntitiesRef.current = [];
      buildingHeightsRef.current = new Map();
    };
  }, [context, url, heightAttribute]);

  // Recolorir sem recarregar o GeoJSON nem reamostrar o terreno — só troca o
  // material das entidades já carregadas quando o usuário muda a cor pelo
  // seletor no painel de camadas.
  useEffect(() => {
    if (!polygonEntitiesRef.current.length) return;
    applyColors(polygonEntitiesRef.current, buildingHeightsRef.current, customColor);
  }, [customColor]);

  return null;
}
