import { useEffect, useMemo, useState } from "react";
import * as Cesium from "cesium";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { useCesiumContext, useRelevo } from "../leaflet";
import { LegendaJundiai, useItensNaLegenda } from "./legenda-jundiai";
import { posicionarCamada } from "./ordem-cesium";

// "Taxa de Ocupação — Jundiaí" (17/12, Renato). Lotes da Ana (Lotes_Parametros_Recorte_1km)
// convertidos por ferramentas_1/gerar_taxa_ocupacao.py em duas feições por lote:
//   tipo "lote"     -> o lote inteiro;
//   tipo "ocupacao" -> o lote encolhido (buffer negativo, cantos em esquadro), centralizado,
//                      com área = Area_TO (Area_lote x TO, que já vem no arquivo).
// Desenho como no QGIS do Renato: o lote pintado de MARROM com linha preta fina, e a
// ocupação em SALMÃO por cima; a sobra (recuo) aparece como uma faixa marrom.
//
// DRAPE (22/12, Renato): os quadradinhos vetoriais (MVT) viram IMAGEM no navegador e entram no
// globo como camada de imagem, igual ao mapa base e à ortofoto. O Cesium cola a imagem no
// relevo, então a camada acompanha o chão e as construções ficam por cima. Antes:
//   - GroundPrimitive (polígonos pintados no relevo a cada quadro): pesava ao navegar;
//   - placas planas na maior altura do lote (21/12): leves, mas em lote grande e inclinado
//     ficavam no ar e cobriam os prédios.
// Só existe no 3D (ver utils/camada-so-no-3d.ts), sobre o MDT ou sem relevo.

export const COR_LOTE = "#8C5F0F";
export const COR_OCUPACAO = "#FAD4BF";
export const COR_LINHA_LOTE = "#000000";

const ITEM_LOTE = { cor: COR_LOTE, texto: "Lote", borda: COR_LINHA_LOTE };

type Servico = {
  mvtUrl?: string;
  limites?: [number, number, number, number]; // [oeste, sul, leste, norte] em graus
  zoomMin?: number;
  zoomMax?: number;
};
type Props = {
  layer: { service?: Servico; options?: { customColor?: string } };
  zIndex?: number;
};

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

// Lado da imagem, em pixels. 512 (o dobro do padrão) deixa as linhas nítidas de perto.
const LADO = 512;
// Quantos níveis além do último gerado (z18) a imagem é refeita a partir do vetor, para
// continuar nítida com a câmera perto do chão.
const NIVEIS_EXTRAS = 4;

async function desenharQuadradinho(
  mvtUrl: string,
  zoomMax: number,
  cor: string,
  x: number,
  y: number,
  z: number
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = LADO;

  // Acima do zoom gerado: usar o quadradinho ancestral, ampliado e deslocado.
  const fator = 2 ** Math.max(0, z - zoomMax);
  const xPai = Math.floor(x / fator);
  const yPai = Math.floor(y / fator);
  const endereco = mvtUrl
    .replace("{z}", String(Math.min(z, zoomMax)))
    .replace("{x}", String(xPai))
    .replace("{y}", String(yPai));

  const camada = (await buscarQuadradinho(endereco))?.layers.lotes;
  if (!camada) return canvas;

  const ctx = canvas.getContext("2d")!;
  const escala = (LADO * fator) / camada.extent;
  const dx = (x - xPai * fator) * LADO;
  const dy = (y - yPai * fator) * LADO;

  // Um traçado por lote: num traçado único o custo dispara com milhares de contornos.
  const cadaUm = (tipo: string, pintar: () => void) => {
    for (let i = 0; i < camada.length; i++) {
      const feicao = camada.feature(i);
      if (feicao.properties.tipo !== tipo) continue;
      ctx.beginPath();
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const anel of feicao.loadGeometry()) {
        anel.forEach((ponto, k) => {
          const px = ponto.x * escala - dx;
          const py = ponto.y * escala - dy;
          x0 = Math.min(x0, px);
          y0 = Math.min(y0, py);
          x1 = Math.max(x1, px);
          y1 = Math.max(y1, py);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
      }
      if (x1 < -4 || y1 < -4 || x0 > LADO + 4 || y0 > LADO + 4) continue;
      pintar();
    }
  };

  // De longe a linha preta engoliria os lotes pequenos: afina até sumir.
  const linha = z >= 18 ? 2 : z === 17 ? 1.5 : z === 16 ? 1 : z === 15 ? 0.5 : 0;
  ctx.fillStyle = COR_LOTE;
  ctx.strokeStyle = COR_LINHA_LOTE;
  ctx.lineWidth = linha;
  cadaUm("lote", () => {
    ctx.fill();
    if (linha) ctx.stroke();
  });
  ctx.fillStyle = cor;
  cadaUm("ocupacao", () => ctx.fill());
  return canvas;
}

export function TaxaOcupacaoJundiaiLayer({ layer, zIndex = 0 }: Props) {
  const viewer = useCesiumContext();
  const relevo = useRelevo((estado) => estado.relevo);
  const { mvtUrl, limites, zoomMin = 12, zoomMax = 18 } = layer?.service ?? {};
  const cor = layer?.options?.customColor ?? COR_OCUPACAO;
  const chaveLimites = limites?.join(",");
  const [imagem, setImagem] = useState<Cesium.ImageryLayer | null>(null);

  // No MDS o painel trava a camada: a imagem subiria nos telhados e árvores.
  const bloqueado = relevo === "mds";

  useEffect(() => {
    if (!viewer || !mvtUrl || !limites || bloqueado) return;
    const provedor = new Cesium.UrlTemplateImageryProvider({
      url: mvtUrl,
      tilingScheme: new Cesium.WebMercatorTilingScheme(),
      rectangle: Cesium.Rectangle.fromDegrees(...limites),
      tileWidth: LADO,
      tileHeight: LADO,
      minimumLevel: zoomMin,
      maximumLevel: zoomMax + NIVEIS_EXTRAS,
      hasAlphaChannel: true,
      enablePickFeatures: false
    });
    // Em vez de baixar uma imagem pronta, desenha o quadradinho vetorial.
    provedor.requestImage = (x, y, z) => desenharQuadradinho(mvtUrl, zoomMax, cor, x, y, z);

    const nova = viewer.imageryLayers.addImageryProvider(provedor);
    setImagem(nova);
    return () => {
      setImagem(null);
      if (!viewer.isDestroyed()) viewer.imageryLayers.remove(nova, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewer, mvtUrl, chaveLimites, zoomMin, zoomMax, cor, bloqueado]);

  // Mesma ordem do painel: por cima da ortofoto e do sombreado, que vêm abaixo na lista.
  useEffect(() => {
    if (viewer && imagem && viewer.imageryLayers.contains(imagem))
      posicionarCamada(viewer, imagem, zIndex);
  }, [viewer, imagem, zIndex]);

  const itens = useMemo(() => [ITEM_LOTE, { cor, texto: "Projeção da TO" }], [cor]);
  useItensNaLegenda("taxa-ocupacao", 4, itens, !!imagem);
  return imagem ? <LegendaJundiai chave="taxa-ocupacao" /> : null;
}
