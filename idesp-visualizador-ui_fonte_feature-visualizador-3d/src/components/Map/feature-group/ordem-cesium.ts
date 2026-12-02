import * as Cesium from "cesium";

// Ordem de desenho no globo. A coleção de camadas do Cesium desenha pela posição, e
// toda camada nova entra no fim: sem isto, trocar o mapa base o colocaria por cima
// da ortofoto e das demais camadas.
export const ORDEM_MAPA_BASE = -1;

const ordens = new WeakMap<Cesium.ImageryLayer, number>();

export function posicionarCamada(
  viewer: Cesium.Viewer,
  camada: Cesium.ImageryLayer,
  ordem: number
) {
  ordens.set(camada, ordem);

  const colecao = viewer.imageryLayers;
  let destino = 0;
  for (let i = 0; i < colecao.length; i++) {
    const outra = colecao.get(i);
    if (outra !== camada && (ordens.get(outra) ?? 0) <= ordem) destino++;
  }

  let atual = colecao.indexOf(camada);
  for (; atual > destino; atual--) colecao.lower(camada);
  for (; atual < destino; atual++) colecao.raise(camada);
}
