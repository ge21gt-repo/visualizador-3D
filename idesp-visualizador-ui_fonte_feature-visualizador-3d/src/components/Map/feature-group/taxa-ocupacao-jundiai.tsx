import { useEffect, useMemo, useState } from "react";
import * as Cesium from "cesium";
import L from "leaflet";
import { GeoJSON, useMap, useMapEvent } from "react-leaflet";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { useCesiumContext, useMapType } from "../leaflet";
import { LegendaJundiai, useItensNaLegenda } from "./legenda-jundiai";

// "Taxa de Ocupação — Jundiaí" (17/12, Renato). Lotes da Ana (Lotes_Parametros_Recorte_1km)
// convertidos por ferramentas_1/gerar_taxa_ocupacao.py em duas feições por lote, em pares
// (lote, ocupação), na mesma ordem:
//   tipo "lote"     -> o lote inteiro;
//   tipo "ocupacao" -> o lote encolhido (buffer negativo, cantos em esquadro), centralizado,
//                      com área = Area_TO (Area_lote x TO, que já vem no arquivo).
// Desenho como no QGIS do Renato: o lote pintado de MARROM com linha preta fina, e a
// ocupação em SALMÃO por cima; a sobra (recuo) aparece como uma faixa marrom.
// No 3D, polígonos "colados" no chão não respeitam ordem de sobreposição, então o marrom é
// desenhado só como a faixa (lote com a ocupação recortada como buraco). Nenhum lote do
// arquivo tem buraco próprio, então a faixa é exata.

export const COR_LOTE = "#8C5F0F";
export const COR_OCUPACAO = "#FAD4BF";
export const COR_LINHA_LOTE = "#000000";

const ITENS_LEGENDA = [
  { cor: COR_LOTE, texto: "Lote", borda: COR_LINHA_LOTE },
  { cor: COR_OCUPACAO, texto: "Projeção da TO" }
];

type Feicao = {
  properties: { tipo: "lote" | "ocupacao" };
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: any };
};
type Colecao = { type: "FeatureCollection"; features: Feicao[] };

// Um download só por endereço, compartilhado entre 2D e 3D.
const arquivos = new Map<string, Promise<Colecao>>();
function carregar(url: string) {
  let p = arquivos.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => arquivos.delete(url));
    arquivos.set(url, p);
  }
  return p;
}

// Lista de polígonos (cada um = lista de anéis em [lon, lat]).
function poligonos(g: Feicao["geometry"]): number[][][][] {
  return g.type === "Polygon" ? [g.coordinates] : g.coordinates;
}

type Servico = {
  url?: string;
  mvtUrl?: string;
  limites?: [number, number, number, number];
  zoomMin?: number;
  zoomMax?: number;
};
type Props = {
  layer: { service?: Servico; options?: { customColor?: string } };
};

export function TaxaOcupacaoJundiaiLayer({ layer }: Props) {
  const { isCesium } = useMapType();
  const servico = layer?.service ?? {};
  const url = servico.url;
  const cor = layer?.options?.customColor ?? COR_OCUPACAO;
  const [dados, setDados] = useState<Colecao | null>(null);
  const [desenhada, setDesenhada] = useState(false);
  // No 2D, com quadradinhos vetoriais disponíveis, o GeoJSON nem é baixado.
  const usarMvt = !isCesium && !!servico.mvtUrl;

  useEffect(() => {
    if (!url || usarMvt) return;
    let cancelado = false;
    carregar(url)
      .then((d) => !cancelado && setDados(d))
      .catch((err) => console.error("[TaxaOcupacaoJundiaiLayer] Falha ao carregar:", err));
    return () => {
      cancelado = true;
    };
  }, [url, usarMvt]);

  const itens = useMemo(
    () => [ITENS_LEGENDA[0], { ...ITENS_LEGENDA[1], cor }],
    [cor]
  );
  useItensNaLegenda("taxa-ocupacao", 4, itens, desenhada);

  if (usarMvt) {
    return (
      <>
        <LotesMvt2D servico={servico} cor={cor} aoDesenhar={setDesenhada} />
        {desenhada && <LegendaJundiai chave="taxa-ocupacao" />}
      </>
    );
  }
  if (!dados) return null;
  return (
    <>
      {isCesium ? (
        <Desenho3D dados={dados} cor={cor} aoDesenhar={setDesenhada} />
      ) : (
        <Desenho2D dados={dados} cor={cor} aoDesenhar={setDesenhada} />
      )}
      {desenhada && <LegendaJundiai chave="taxa-ocupacao" />}
    </>
  );
}

type PropsDesenho = { dados: Colecao; cor: string; aoDesenhar: (sim: boolean) => void };

// ---------------------------------------------------------------------------------------
// 2D com quadradinhos vetoriais (MVT). Cada quadradinho de 256 px é um canvas próprio: o
// Leaflet só pede os da tela e não redesenha nada ao arrastar, ao contrário do GeoJSON
// inteiro num canvas só (130–330 ms por redesenho no z15–16). Acima do zoom máximo gerado,
// o quadradinho "pai" é desenhado ampliado (é vetor: continua nítido).

type QuadradinhoVetorial = VectorTile | null; // null = sem lotes ali (404/403)
const quadradinhos = new Map<string, Promise<QuadradinhoVetorial>>();
function buscarQuadradinho(endereco: string): Promise<QuadradinhoVetorial> {
  let p = quadradinhos.get(endereco);
  if (!p) {
    p = fetch(endereco).then(async (r) => {
      // Quadradinho que não existe: 404 no backend local, 403 na AWS (S3).
      if (r.status === 404 || r.status === 403) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return new VectorTile(new Pbf(await r.arrayBuffer()));
    });
    p.catch(() => quadradinhos.delete(endereco));
    quadradinhos.set(endereco, p);
  }
  return p;
}

function LotesMvt2D({
  servico,
  cor,
  aoDesenhar
}: {
  servico: Servico;
  cor: string;
  aoDesenhar: (sim: boolean) => void;
}) {
  const map = useMap();
  const { mvtUrl, limites, zoomMin = 12, zoomMax = 18 } = servico;

  useEffect(() => {
    if (!mvtUrl) return;
    const Camada = L.GridLayer.extend({
      createTile(coords: L.Coords, done: L.DoneCallback) {
        const tamanho = (this as L.GridLayer).getTileSize();
        const razao = window.devicePixelRatio || 1;
        const canvas = L.DomUtil.create("canvas") as HTMLCanvasElement;
        canvas.width = tamanho.x * razao;
        canvas.height = tamanho.y * razao;

        // Acima do zoom gerado: usar o quadradinho ancestral, ampliado e deslocado.
        const subir = Math.max(0, coords.z - zoomMax);
        const fator = 2 ** subir;
        const z = coords.z - subir;
        const x = Math.floor(coords.x / fator);
        const y = Math.floor(coords.y / fator);
        const endereco = mvtUrl
          .replace("{z}", String(z))
          .replace("{x}", String(x))
          .replace("{y}", String(y));

        buscarQuadradinho(endereco)
          .then((vt) => {
            const camada = vt?.layers.lotes;
            if (camada) {
              const ctx = canvas.getContext("2d")!;
              const esc = (tamanho.x * fator) / camada.extent;
              const dx = (coords.x - x * fator) * tamanho.x;
              const dy = (coords.y - y * fator) * tamanho.y;
              ctx.scale(razao, razao);
              const caminho = (tipo: string) => {
                const p = new Path2D();
                for (let i = 0; i < camada.length; i++) {
                  const f = camada.feature(i);
                  if (f.properties.tipo !== tipo) continue;
                  for (const anel of f.loadGeometry()) {
                    anel.forEach((pt, k) => {
                      const px = pt.x * esc - dx;
                      const py = pt.y * esc - dy;
                      if (k === 0) p.moveTo(px, py);
                      else p.lineTo(px, py);
                    });
                    p.closePath();
                  }
                }
                return p;
              };
              // Lote: marrom com linha preta fina; ocupação (Projeção da TO) por cima.
              const lotes = caminho("lote");
              ctx.fillStyle = COR_LOTE;
              ctx.fill(lotes);
              ctx.strokeStyle = COR_LINHA_LOTE;
              ctx.globalAlpha = 0.9;
              ctx.lineWidth = 0.8;
              ctx.stroke(lotes);
              ctx.globalAlpha = 1;
              ctx.fillStyle = cor;
              ctx.fill(caminho("ocupacao"));
            }
            done(undefined, canvas);
          })
          .catch((err) => done(err, canvas));
        return canvas;
      }
    });

    const camada: L.GridLayer = new (Camada as any)({
      pane: "overlayPane",
      minZoom: zoomMin,
      bounds: limites
        ? L.latLngBounds([limites[1], limites[0]], [limites[3], limites[2]])
        : undefined
    });
    camada.addTo(map);
    aoDesenhar(true);
    return () => {
      aoDesenhar(false);
      camada.remove();
    };
  }, [map, mvtUrl, cor, zoomMin, zoomMax, limites?.join(","), aoDesenhar]);

  return null;
}

// ---------------------------------------------------------------------------------------
// Reserva: camada sem endereço de quadradinhos (ex.: vinda de um contexto antigo) usa o
// GeoJSON inteiro, só de perto (17/12, Renato): com o recorte inteiro na tela (z15–16), cada
// redesenho dos ~17 mil polígonos levava 130–330 ms ao soltar o arrasto ou mudar o zoom.
const ZOOM_MINIMO_2D = 17;

function Desenho2D(props: PropsDesenho) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvent("zoomend", () => setZoom(map.getZoom()));
  return zoom >= ZOOM_MINIMO_2D ? <Lotes2D {...props} /> : null;
}

function Lotes2D({ dados, cor, aoDesenhar }: PropsDesenho) {
  // Canvas: com ~17 mil polígonos, SVG deixaria o mapa lento. A ordem do arquivo (lote,
  // depois a ocupação dele) põe o salmão por cima do marrom.
  const renderer = useMemo(() => L.canvas({ padding: 0.5 }), []);
  useEffect(() => {
    aoDesenhar(true);
    return () => aoDesenhar(false);
  }, [aoDesenhar]);
  return (
    <GeoJSON
      key={cor}
      data={dados as any}
      // @ts-expect-error renderer é aceito pelo L.GeoJSON (repassado aos polígonos)
      renderer={renderer}
      interactive={false}
      style={(f: any) =>
        f?.properties?.tipo === "lote"
          ? { color: COR_LINHA_LOTE, weight: 0.8, opacity: 0.9, fillColor: COR_LOTE, fillOpacity: 1 }
          : { stroke: false, fillColor: cor, fillOpacity: 1 }
      }
    />
  );
}

function Desenho3D({ dados, cor, aoDesenhar }: PropsDesenho) {
  const viewer = useCesiumContext();

  useEffect(() => {
    if (!viewer) return;
    let cancelado = false;
    const criadas: (Cesium.GroundPrimitive | Cesium.GroundPolylinePrimitive)[] = [];

    (async () => {
      await Cesium.GroundPrimitive.initializeTerrainHeights();
      if (cancelado || viewer.isDestroyed()) return;

      const anel = (a: number[][]) => Cesium.Cartesian3.fromDegreesArray(a.flat());
      const faixas: Cesium.GeometryInstance[] = [];
      const miolos: Cesium.GeometryInstance[] = [];
      const linhas: Cesium.GeometryInstance[] = [];
      const corLote = Cesium.ColorGeometryInstanceAttribute.fromColor(
        Cesium.Color.fromCssColorString(COR_LOTE)
      );
      const corMiolo = Cesium.ColorGeometryInstanceAttribute.fromColor(
        Cesium.Color.fromCssColorString(cor)
      );

      for (let i = 0; i + 1 < dados.features.length; i += 2) {
        const lote = dados.features[i];
        const ocupacao = dados.features[i + 1];
        if (lote.properties.tipo !== "lote" || ocupacao.properties.tipo !== "ocupacao") continue;
        const pecas = poligonos(ocupacao.geometry);

        // Faixa marrom: o lote com as peças da ocupação recortadas.
        for (const aneisLote of poligonos(lote.geometry)) {
          const contorno = anel(aneisLote[0]);
          faixas.push(
            new Cesium.GeometryInstance({
              geometry: new Cesium.PolygonGeometry({
                polygonHierarchy: new Cesium.PolygonHierarchy(
                  contorno,
                  pecas.map((p) => new Cesium.PolygonHierarchy(anel(p[0])))
                )
              }),
              attributes: { color: corLote }
            })
          );
          linhas.push(
            new Cesium.GeometryInstance({
              geometry: new Cesium.GroundPolylineGeometry({ positions: contorno, width: 1 })
            })
          );
        }
        // Miolo salmão: a área de ocupação.
        for (const p of pecas) {
          miolos.push(
            new Cesium.GeometryInstance({
              geometry: new Cesium.PolygonGeometry({ polygonHierarchy: new Cesium.PolygonHierarchy(anel(p[0])) }),
              attributes: { color: corMiolo }
            })
          );
        }
      }

      const preenchimento = (instancias: Cesium.GeometryInstance[]) =>
        new Cesium.GroundPrimitive({
          geometryInstances: instancias,
          appearance: new Cesium.PerInstanceColorAppearance({ flat: true, translucent: false }),
          classificationType: Cesium.ClassificationType.TERRAIN
        });

      criadas.push(
        preenchimento(faixas),
        preenchimento(miolos),
        new Cesium.GroundPolylinePrimitive({
          geometryInstances: linhas,
          appearance: new Cesium.PolylineMaterialAppearance({
            material: Cesium.Material.fromType("Color", {
              color: Cesium.Color.fromCssColorString(COR_LINHA_LOTE).withAlpha(0.9)
            })
          }),
          classificationType: Cesium.ClassificationType.TERRAIN
        })
      );
      criadas.forEach((p) => viewer.scene.groundPrimitives.add(p));
      viewer.scene.requestRender();
      aoDesenhar(true);
    })().catch((err) => console.error("[TaxaOcupacaoJundiaiLayer] Falha ao desenhar:", err));

    return () => {
      cancelado = true;
      aoDesenhar(false);
      if (viewer.isDestroyed()) return;
      criadas.forEach((p) => viewer.scene.groundPrimitives.remove(p));
    };
  }, [viewer, dados, cor, aoDesenhar]);

  return null;
}
