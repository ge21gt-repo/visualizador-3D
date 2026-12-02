import * as Cesium from "cesium";

// Leitura única do GeoJSON de edificações da Ana (plano do Pablo, Sprint 1: "leitura única
// do GeoJSON V2 para existente e potencial adicional, sem carga duplicada"). As camadas
// "Construções atuais" (cinza) e "Potencial CA máximo" (laranja/vermelho) e a ferramenta de
// seleção de área usam a MESMA promessa: o arquivo é baixado e interpretado uma vez por URL.
//
// As regras abaixo vêm da reunião de 09/11 com a Ana e valem igual na tela e na soma:
// - "null não mexe": sem Alt_CA_Max não há potencial (estoque 0, nada laranja);
// - o potencial é cortado no gabarito (Limite_H, altura máxima em metros);
// - estoque negativo (prédio que já passa do CA máximo) conta como 0;
// - m² praticado = AreaEdif × Num_Pav; estoque em m² = AreaEdif × estoque ÷ 3 m por pavimento.

export const METROS_POR_PAVIMENTO = 3;

export type Edificacao = {
  // Código do Google Open Buildings (coluna "chave"): o mesmo prédio no 2D, 3D e RV.
  id: string;
  // Contorno externo de cada polígono, em [lon, lat]. Quase sempre um só.
  aneis: number[][][];
  // Centro simples (média dos vértices): base do relevo e teste de "dentro da área".
  lon: number;
  lat: number;
  areaEdif: number;
  numPav: number;
  // Altura praticada (Num_Pav × 3): o prédio cinza.
  altAtual: number;
  // Altura máxima permitida = min(Alt_CA_Max, Limite_H); nulo quando não há CA máximo.
  topoPermitido: number | null;
  // Quanto ainda cabe, em metros, já cortado no gabarito e nunca negativo.
  estoque: number;
  // O CA máximo passaria do gabarito: o bloco laranja vira vermelho.
  cortado: boolean;
  // Mesma conta até o CA básico (27/11, Renato): min(Alt_CA_Bas, Limite_H) − Alt_Atual,
  // nunca negativo; sem Alt_CA_Bas, 0 ("null não mexe").
  estoqueBasico: number;
};

function numeroOuNulo(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

function interpretar(feicao: any): Edificacao | null {
  const props = feicao?.properties ?? {};
  const geometria = feicao?.geometry;
  const poligonos: number[][][][] =
    geometria?.type === "MultiPolygon"
      ? geometria.coordinates
      : geometria?.type === "Polygon"
        ? [geometria.coordinates]
        : [];
  const aneis = poligonos.map((p) => p?.[0]).filter((anel) => anel?.length >= 3);
  if (!aneis.length) return null;

  let somaLon = 0;
  let somaLat = 0;
  let total = 0;
  for (const anel of aneis) {
    for (const [lon, lat] of anel) {
      somaLon += lon;
      somaLat += lat;
      total++;
    }
  }

  const altAtual = Math.max(0, numeroOuNulo(props.Alt_Atual) ?? 0);
  const altCaMax = numeroOuNulo(props.Alt_CA_Max);
  const limiteH = numeroOuNulo(props.Limite_H);
  const topoPermitido =
    altCaMax === null ? null : limiteH === null ? altCaMax : Math.min(altCaMax, limiteH);
  const altCaBas = numeroOuNulo(props.Alt_CA_Bas);
  const topoBasico =
    altCaBas === null ? null : limiteH === null ? altCaBas : Math.min(altCaBas, limiteH);

  return {
    id: String(props.chave ?? props.fid ?? `${somaLon},${somaLat}`),
    aneis,
    lon: somaLon / total,
    lat: somaLat / total,
    areaEdif: numeroOuNulo(props.AreaEdif) ?? 0,
    numPav: numeroOuNulo(props.Num_Pav) ?? 0,
    altAtual,
    topoPermitido,
    estoque: topoPermitido === null ? 0 : Math.max(0, topoPermitido - altAtual),
    cortado: altCaMax !== null && limiteH !== null && altCaMax > limiteH,
    estoqueBasico: topoBasico === null ? 0 : Math.max(0, topoBasico - altAtual)
  };
}

const carregamentos = new Map<string, Promise<Edificacao[]>>();

export function carregarEdificacoes(url: string): Promise<Edificacao[]> {
  let promessa = carregamentos.get(url);
  if (!promessa) {
    promessa = fetch(url)
      .then((resposta) => {
        if (!resposta.ok) throw new Error(`Falha ao carregar edificações (${resposta.status})`);
        return resposta.json();
      })
      .then((dados) =>
        (dados?.features ?? [])
          .map(interpretar)
          .filter((e: Edificacao | null): e is Edificacao => e !== null)
      );
    carregamentos.set(url, promessa);
    // Falhou: esquecer, para a próxima tentativa buscar de novo.
    promessa.catch(() => carregamentos.delete(url));
  }
  return promessa;
}

// Altura do relevo no centro de cada prédio, uma vez por relevo: as duas camadas e a troca
// MDS ↔ MDT reaproveitam a mesma amostra. Com MDS a altura cai no telhado; com MDT, no chão.
const amostras = new WeakMap<
  Cesium.TerrainProvider,
  WeakMap<Edificacao[], Promise<(number | undefined)[]>>
>();

export function alturasDoRelevo(
  relevo: Cesium.TerrainProvider,
  edificacoes: Edificacao[]
): Promise<(number | undefined)[]> {
  let porLista = amostras.get(relevo);
  if (!porLista) {
    porLista = new WeakMap();
    amostras.set(relevo, porLista);
  }
  let promessa = porLista.get(edificacoes);
  if (!promessa) {
    const pontos = edificacoes.map((e) => Cesium.Cartographic.fromDegrees(e.lon, e.lat));
    promessa = Cesium.sampleTerrainMostDetailed(relevo, pontos).then((amostrados) =>
      amostrados.map((p) => (Number.isFinite(p.height) ? p.height : undefined))
    );
    porLista.set(edificacoes, promessa);
    promessa.catch(() => porLista!.delete(edificacoes));
  }
  return promessa;
}

// Ray-casting par-ímpar em plano lon/lat: aproximação adequada para áreas de alguns
// quilômetros (bairro, quadra, entorno de estação).
export function dentroDoPoligono(lon: number, lat: number, poligono: number[][]) {
  let dentro = false;
  const n = poligono.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [xi, yi] = poligono[i];
    const [xj, yj] = poligono[j];
    const intersecta = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersecta) dentro = !dentro;
  }
  return dentro;
}

export type SomaDaArea = { quantidade: number; m2Praticado: number; estoqueM2: number };

// Os três números que a Ana pediu para a área selecionada (foto de 09/11).
export function somarArea(edificacoes: Edificacao[], poligono: number[][]): SomaDaArea {
  let quantidade = 0;
  let m2Praticado = 0;
  let estoqueM2 = 0;
  for (const e of edificacoes) {
    if (!dentroDoPoligono(e.lon, e.lat, poligono)) continue;
    quantidade++;
    m2Praticado += e.areaEdif * e.numPav;
    estoqueM2 += e.areaEdif * (e.estoque / METROS_POR_PAVIMENTO);
  }
  return { quantidade, m2Praticado, estoqueM2 };
}
