import { useEffect, useState } from "react";
import * as Cesium from "cesium";
import { useCesiumContext, useRelevo } from "../leaflet";

// Modelo 3D (GLB) posicionado no globo: hoje, a "Estação de trem — Jundiaí" (22/12, Renato).
// Baixado só ao ligar a camada. O GLB já vem em metros, com o centro da planta na origem e a
// base em altura 0 (ferramentas_1/montar_estacao_glb.mjs). `rumo` = graus a partir do norte,
// no sentido do relógio, do eixo comprido do modelo.
//
// A base fica na altura do chão do MDT naquele ponto, ou em 0 sem relevo. No MDS a camada
// fica travada: ele já traz o volume da estação de verdade.

type Servico = { url?: string; lon?: number; lat?: number; rumo?: number; ajusteAltura?: number };

export function ModeloJundiaiLayer({ layer }: { layer: { service?: Servico } }) {
  const viewer = useCesiumContext();
  const relevo = useRelevo((estado) => estado.relevo);
  const { url, lon, lat, rumo = 0, ajusteAltura = 0 } = layer?.service ?? {};
  const [modelo, setModelo] = useState<Cesium.Model | null>(null);

  useEffect(() => {
    if (!viewer || !url) return;
    let cancelado = false;
    let criado: Cesium.Model | null = null;
    Cesium.Model.fromGltfAsync({ url, show: false })
      .then((novo) => {
        if (cancelado || viewer.isDestroyed()) return void novo.destroy();
        criado = viewer.scene.primitives.add(novo);
        setModelo(novo);
      })
      .catch((erro) => console.error("Falha ao carregar o modelo 3D:", erro));
    return () => {
      cancelado = true;
      setModelo(null);
      // remove() também destrói o modelo.
      if (criado && !viewer.isDestroyed()) viewer.scene.primitives.remove(criado);
    };
  }, [viewer, url]);

  useEffect(() => {
    if (!viewer || !modelo || lon === undefined || lat === undefined) return;
    modelo.show = false;
    if (relevo === "mds") return;
    let cancelado = false;
    const posicionar = async () => {
      const ponto = Cesium.Cartographic.fromDegrees(lon, lat);
      if (relevo) await Cesium.sampleTerrainMostDetailed(viewer.terrainProvider, [ponto]);
      if (cancelado || modelo.isDestroyed()) return;
      if (ponto.height === undefined) throw new Error("sem altura do relevo no ponto");
      modelo.modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(
        Cesium.Cartesian3.fromRadians(
          ponto.longitude,
          ponto.latitude,
          ponto.height + ajusteAltura
        ),
        new Cesium.HeadingPitchRoll(Cesium.Math.toRadians(rumo), 0, 0)
      );
      modelo.show = true;
    };
    posicionar().catch((erro) => console.error("Falha ao posicionar o modelo 3D:", erro));
    return () => {
      cancelado = true;
    };
  }, [viewer, modelo, relevo, lon, lat, rumo, ajusteAltura]);

  return null;
}
