/* eslint-disable @typescript-eslint/no-explicit-any */
import { Tooltip } from "antd";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BsSpeedometer2 } from "react-icons/bs";
import * as Cesium from "cesium";
import { useMapType, useViewer3D } from "../../../Map/leaflet";

// Painel de leitura da cena 3D, equivalente ao da demonstração do Renato:
// altitude da câmera, qual tile da ortofoto está sendo mostrado no centro da
// tela e em que nível de detalhe o relevo está ali.
//
// Os números saem do que está EFETIVAMENTE desenhado, não de estimativa:
// - o nível e o tile vêm do tile de relevo que cobre o centro da tela e da
//   imagem que o Cesium anexou a ele;
// - o máximo disponível vem do índice do próprio relevo
//   (availability.computeMaximumLevelAtPosition), por isso ele mostra 16 no
//   centro de Jundiaí e 18 na faixa oeste, que é a cobertura real (lição 23).
const INTERVALO_MS = 300;

type Leitura = {
  alturaCamera: number;
  alturaTerreno?: number;
  nivelRelevo?: number;
  nivelMaximo?: number;
  ortofoto?: { z: number; x: number; y: number };
};

function lerCena(viewer: Cesium.Viewer): Leitura {
  const camera = viewer.camera.positionCartographic;
  const leitura: Leitura = { alturaCamera: camera.height };

  // Ponto do globo no centro da tela. Sem isso, a leitura seguiria a posição
  // da câmera, que numa visão inclinada fica longe do que está no meio da tela.
  const canvas = viewer.canvas;
  const centroTela = new Cesium.Cartesian2(canvas.clientWidth / 2, canvas.clientHeight / 2);
  const raio = viewer.camera.getPickRay(centroTela);
  const posicao = raio ? viewer.scene.globe.pick(raio, viewer.scene) : undefined;
  const centro = posicao ? Cesium.Cartographic.fromCartesian(posicao) : camera;

  leitura.alturaTerreno = viewer.scene.globe.getHeight(centro);

  const tiles: any[] = (viewer.scene.globe as any)?._surface?._tilesToRender ?? [];
  const tile = tiles.find((t) => t?.rectangle && Cesium.Rectangle.contains(t.rectangle, centro));
  if (tile) {
    leitura.nivelRelevo = tile.level;
    // Cada tile de relevo carrega as imagens que estão coladas nele; a última
    // é a da camada de imagem no topo, que é a base escolhida no painel.
    const imagens: any[] = tile.data?.imagery ?? [];
    for (const camada of imagens) {
      const imagem = camada?.readyImagery ?? camada?.loadingImagery;
      if (imagem && imagem.level !== undefined) {
        leitura.ortofoto = { z: imagem.level, x: imagem.x, y: imagem.y };
      }
    }
  }

  const disponibilidade = (viewer.terrainProvider as any)?.availability;
  const maximo = disponibilidade?.computeMaximumLevelAtPosition?.(centro);
  if (typeof maximo === "number" && maximo >= 0) leitura.nivelMaximo = maximo;

  return leitura;
}

const metros = (valor?: number) =>
  valor === undefined || valor === null || !Number.isFinite(valor)
    ? "—"
    : `${Math.round(valor).toLocaleString("pt-BR")} m`;

function PainelInfo3D({ viewer }: { viewer: Cesium.Viewer }) {
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const ultimaRef = useRef(0);

  useEffect(() => {
    const atualizar = () => {
      const agora = performance.now();
      if (agora - ultimaRef.current < INTERVALO_MS) return;
      ultimaRef.current = agora;
      try {
        setLeitura(lerCena(viewer));
      } catch {
        // Cena em transição (viewer destruído, relevo trocando): ignora esta
        // passada e tenta na próxima.
      }
    };

    viewer.scene.postRender.addEventListener(atualizar);
    return () => {
      if (!viewer.isDestroyed()) viewer.scene.postRender.removeEventListener(atualizar);
    };
  }, [viewer]);

  const linhas = [
    ["Altitude da câmera", metros(leitura?.alturaCamera)],
    ["Altitude do terreno", metros(leitura?.alturaTerreno)],
    [
      "Tile da ortofoto",
      leitura?.ortofoto
        ? `z=${leitura.ortofoto.z} x=${leitura.ortofoto.x} y=${leitura.ortofoto.y}`
        : "—"
    ],
    [
      "Detalhe do relevo",
      leitura?.nivelRelevo === undefined
        ? "—"
        : `nível ${leitura.nivelRelevo} de ${leitura.nivelMaximo ?? "?"} disponíveis aqui`
    ]
  ];

  return createPortal(
    <div className="pointer-events-none fixed bottom-4 left-14 z-[1000] rounded-md bg-[#303336]/90 px-3 py-2 font-mono text-[13px] leading-6 text-white shadow-lg">
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo}>
          <span className="text-white/60">{rotulo}: </span>
          {valor}
        </div>
      ))}
    </div>,
    document.body
  );
}

export const Info3DBtn = () => {
  const type = useMapType();
  const viewer = useViewer3D((estado) => estado.viewer);
  const [aberto, setAberto] = useState(false);

  if (!type.isCesium) return null;

  return (
    <>
      <Tooltip title="Informações da cena 3D" placement="right">
        <button
          className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
          onClick={() => setAberto((valor) => !valor)}
        >
          <BsSpeedometer2 size={20} color={aberto ? "blue" : "gray"} />
        </button>
      </Tooltip>
      {aberto && viewer && <PainelInfo3D viewer={viewer} />}
    </>
  );
};

Info3DBtn.pluginName = "Informações da cena 3D";
