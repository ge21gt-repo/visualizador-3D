import { useEffect, useMemo, useState } from "react";
import * as Cesium from "cesium";
import L from "leaflet";
import { GeoJSON, useMap, useMapEvent } from "react-leaflet";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { esperarRelevo, useCesiumContext, useMapType, useRelevo } from "../leaflet";
import { LegendaJundiai, useItensNaLegenda } from "./legenda-jundiai";
import { dentroDoPoligono } from "../../../service/edificacoes";

// "Taxa de Ocupação — Jundiaí" (17/12, Renato). Lotes da Ana (Lotes_Parametros_Recorte_1km)
// convertidos por ferramentas_1/gerar_taxa_ocupacao.py em duas feições por lote, em pares
// (lote, ocupação), na mesma ordem:
//   tipo "lote"     -> o lote inteiro;
//   tipo "ocupacao" -> o lote encolhido (buffer negativo, cantos em esquadro), centralizado,
//                      com área = Area_TO (Area_lote x TO, que já vem no arquivo).
// Desenho como no QGIS do Renato: o lote pintado de MARROM com linha preta fina, e a
// ocupação em SALMÃO por cima; a sobra (recuo) aparece como uma faixa marrom.
// Desde 21/12 o 3D usa placas paradas na altura do chão (ver Lotes3D), só sobre o MDT: o
// lote marrom inteiro e a ocupação salmão um pouco acima dele, como no 2D.

// Quanto as placas ficam acima do chão amostrado (evita que o relevo "pisque" por cima).
const ACIMA_DO_CHAO = 0.3;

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
  // Com quadradinhos vetoriais disponíveis (2D e 3D), o GeoJSON nem é baixado.
  const usarMvt = !!servico.mvtUrl && !!servico.limites;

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
        {isCesium ? (
          <Desenho3DMvt servico={servico} cor={cor} aoDesenhar={setDesenhada} />
        ) : (
          <LotesMvt2D servico={servico} cor={cor} aoDesenhar={setDesenhada} />
        )}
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

// ---------------------------------------------------------------------------------------
// 3D. Cada lote chega como: polígonos do lote, polígonos da ocupação e as linhas do
// contorno a desenhar. Do GeoJSON (reserva) ou dos quadradinhos vetoriais da AWS.

type LoteDesenho = {
  lote: number[][][][]; // polígonos (anéis em [lon, lat])
  ocupacao: number[][][][];
  linhas: number[][][]; // trechos de contorno em [lon, lat]
  gid: string; // o mesmo lote cortado em vários quadradinhos tem o mesmo gid
};

function lotesDoGeoJSON(dados: Colecao): LoteDesenho[] {
  const lista: LoteDesenho[] = [];
  for (let i = 0; i + 1 < dados.features.length; i += 2) {
    const lote = dados.features[i];
    const ocupacao = dados.features[i + 1];
    if (lote.properties.tipo !== "lote" || ocupacao.properties.tipo !== "ocupacao") continue;
    const pl = poligonos(lote.geometry);
    lista.push({
      lote: pl,
      ocupacao: poligonos(ocupacao.geometry),
      linhas: pl.map((p) => p[0]),
      gid: String((lote.properties as { gid?: unknown }).gid ?? i)
    });
  }
  return lista;
}

// Zoom dos quadradinhos lidos pelo 3D: o z16 cobre o recorte em ~29 arquivos e tem todos os
// 8.414 lotes, com precisão de ~15 cm (4096 unidades por quadradinho de ~560 m).
const ZOOM_MVT_3D = 16;

function lonDoX(x: number, z: number) {
  return (x / 2 ** z) * 360 - 180;
}
function latDoY(y: number, z: number) {
  const n = Math.PI - (2 * Math.PI * y) / 2 ** z;
  return (180 / Math.PI) * Math.atan(Math.sinh(n));
}

// Cada quadradinho traz os lotes cortados na borda dele (mais uma margem). O corte vira um
// lado reto que não existe no lote: as linhas de contorno descartam os trechos inteiramente
// fora do quadradinho (o vizinho desenha esse pedaço). Os preenchimentos se sobrepõem só na
// margem, com a mesma cor, então não aparece emenda.
async function lotesDosQuadradinhos(servico: Servico): Promise<LoteDesenho[]> {
  const { mvtUrl, limites } = servico;
  if (!mvtUrl || !limites) return [];
  const z = ZOOM_MVT_3D;
  const n = 2 ** z;
  const xDe = (lon: number) => Math.floor(((lon + 180) / 360) * n);
  const yDe = (lat: number) => {
    const r = (lat * Math.PI) / 180;
    return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
  };
  const [oeste, sul, leste, norte] = limites;
  const pedidos: Promise<LoteDesenho[]>[] = [];
  for (let x = xDe(oeste); x <= xDe(leste); x++) {
    for (let y = yDe(norte); y <= yDe(sul); y++) {
      const endereco = mvtUrl.replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
      pedidos.push(
        buscarQuadradinho(endereco).then((vt) => {
          const camada = vt?.layers.lotes;
          if (!camada) return [];
          const w = lonDoX(x, z), e = lonDoX(x + 1, z), nn = latDoY(y, z), s = latDoY(y + 1, z);
          const fora = (p: number[]) => [p[0] < w, p[0] > e, p[1] > nn, p[1] < s];
          const porGid = new Map<string, LoteDesenho>();
          for (let i = 0; i < camada.length; i++) {
            const f = camada.feature(i);
            const g = f.toGeoJSON(x, y, z).geometry as Feicao["geometry"];
            if (g.type !== "Polygon" && g.type !== "MultiPolygon") continue;
            const chave = String(f.properties.gid);
            let item = porGid.get(chave);
            if (!item) porGid.set(chave, (item = { lote: [], ocupacao: [], linhas: [], gid: chave }));
            const polis = poligonos(g);
            if (f.properties.tipo === "ocupacao") {
              item.ocupacao.push(...polis);
              continue;
            }
            item.lote.push(...polis);
            for (const p of polis) {
              // Quebra o contorno nos trechos de corte (os dois pontos fora do mesmo lado).
              let trecho: number[][] = [];
              const anel = p[0];
              for (let k = 0; k < anel.length; k++) {
                const a = anel[k];
                const b = anel[(k + 1) % anel.length];
                const fa = fora(a), fb = fora(b);
                const corte = fa.some((v, j) => v && fb[j]);
                if (corte) {
                  if (trecho.length > 1) item.linhas.push(trecho);
                  trecho = [];
                } else {
                  if (trecho.length === 0) trecho.push(a);
                  trecho.push(b);
                }
              }
              if (trecho.length > 1) item.linhas.push(trecho);
            }
          }
          return [...porGid.values()].filter((l) => l.lote.length > 0);
        })
      );
    }
  }
  return (await Promise.all(pedidos)).flat();
}

function Desenho3DMvt({
  servico,
  cor,
  aoDesenhar
}: {
  servico: Servico;
  cor: string;
  aoDesenhar: (sim: boolean) => void;
}) {
  const [lotes, setLotes] = useState<LoteDesenho[] | null>(null);
  useEffect(() => {
    let cancelado = false;
    lotesDosQuadradinhos(servico)
      .then((l) => !cancelado && setLotes(l))
      .catch((err) => console.error("[TaxaOcupacaoJundiaiLayer] Falha nos quadradinhos (3D):", err));
    return () => {
      cancelado = true;
    };
  }, [servico.mvtUrl, servico.limites?.join(",")]);
  return lotes ? <Lotes3D lotes={lotes} cor={cor} aoDesenhar={aoDesenhar} /> : null;
}

function Desenho3D({ dados, cor, aoDesenhar }: PropsDesenho) {
  const lotes = useMemo(() => lotesDoGeoJSON(dados), [dados]);
  return <Lotes3D lotes={lotes} cor={cor} aoDesenhar={aoDesenhar} />;
}

// Pontos de uma grade 4×4 sobre a caixa de cada polígono do lote, só os que caem dentro
// dele: é onde se confere se o chão do meio sobe acima da placa.
function pontosInternos(poligonosDoLote: number[][][][]): number[][] {
  const saida: number[][] = [];
  for (const p of poligonosDoLote) {
    const anel = p[0];
    let o = Infinity, l = -Infinity, s = Infinity, n = -Infinity;
    for (const [lon, lat] of anel) {
      o = Math.min(o, lon); l = Math.max(l, lon); s = Math.min(s, lat); n = Math.max(n, lat);
    }
    for (let i = 1; i <= 4; i++) {
      for (let j = 1; j <= 4; j++) {
        const lon = o + ((l - o) * i) / 5;
        const lat = s + ((n - s) * j) / 5;
        if (dentroDoPoligono(lon, lat, anel)) saida.push([lon, lat]);
      }
    }
  }
  return saida;
}

function Lotes3D({
  lotes,
  cor,
  aoDesenhar
}: {
  lotes: LoteDesenho[];
  cor: string;
  aoDesenhar: (sim: boolean) => void;
}) {
  const viewer = useCesiumContext();
  const relevo = useRelevo((estado) => estado.relevo);

  useEffect(() => {
    if (!viewer) return;
    let cancelado = false;
    const criadas: Cesium.Primitive[] = [];

    (async () => {
      await esperarRelevo(viewer);
      if (cancelado || viewer.isDestroyed()) return;

      // Placas paradas (21/12, Renato): em vez de "pintar" o relevo a cada quadro
      // (GroundPrimitive), o chão é lido UMA vez nos vértices e em alguns pontos dentro de
      // cada lote, e o lote vira placa plana na altura mais alta lida, um pouco acima, como
      // as construções. A mesma altura vale para todos os pedaços do lote (pelo gid), para
      // não haver degrau entre quadradinhos. A camada só é usada sobre o MDT (o painel trava
      // o olho fora dele), cujo chão é liso.
      const todos: number[][][] = [];
      const internos: number[][][] = []; // pontos internos, por item
      for (const item of lotes) {
        for (const p of item.lote) todos.push(p[0]);
        for (const p of item.ocupacao) todos.push(p[0]);
        for (const t of item.linhas) todos.push(t);
        internos.push(pontosInternos(item.lote));
      }
      const pontos = [...todos, ...internos].flatMap((a) =>
        a.map(([lon, lat]) => Cesium.Cartographic.fromDegrees(lon, lat))
      );
      let amostras: (number | undefined)[] = [];
      try {
        const amostrados = await Cesium.sampleTerrainMostDetailed(viewer.terrainProvider, pontos);
        amostras = amostrados.map((p) => (Number.isFinite(p.height) ? p.height : undefined));
      } catch (err) {
        console.error("[TaxaOcupacaoJundiaiLayer] Falha ao amostrar o relevo:", err);
      }
      if (cancelado || viewer.isDestroyed()) return;

      // Fora da área com relevo a amostra vem ~0 ou falta: fica no elipsoide.
      const chao = (h: number | undefined) => (h === undefined || Math.abs(h) < 5 ? 0 : h);
      // Uma altura por lote (pelo gid): o chão mais alto lido nele. Placas planas e
      // paralelas, então o salmão nunca cruza o marrom.
      const alturaPorGid = new Map<string, number>();
      const subir = (gid: string, h: number) =>
        alturaPorGid.set(gid, Math.max(alturaPorGid.get(gid) ?? -Infinity, h));
      let k = 0;
      lotes.forEach((item) => {
        const n =
          item.lote.reduce((s, p) => s + p[0].length, 0) +
          item.ocupacao.reduce((s, p) => s + p[0].length, 0) +
          item.linhas.reduce((s, t) => s + t.length, 0);
        for (let j = 0; j < n; j++) subir(item.gid, chao(amostras[k++]));
      });
      lotes.forEach((item, i) => {
        for (let j = 0; j < internos[i].length; j++) subir(item.gid, chao(amostras[k++]));
      });
      const em = (a: number[][], altura: number) =>
        a.map(([lon, lat]) => Cesium.Cartesian3.fromDegrees(lon, lat, altura));
      const faixas: Cesium.GeometryInstance[] = [];
      const miolos: Cesium.GeometryInstance[] = [];
      const linhas: Cesium.GeometryInstance[] = [];
      const corLote = Cesium.ColorGeometryInstanceAttribute.fromColor(
        Cesium.Color.fromCssColorString(COR_LOTE)
      );
      const corMiolo = Cesium.ColorGeometryInstanceAttribute.fromColor(
        Cesium.Color.fromCssColorString(cor)
      );
      const corLinha = Cesium.ColorGeometryInstanceAttribute.fromColor(
        Cesium.Color.fromCssColorString(COR_LINHA_LOTE)
      );

      for (const item of lotes) {
        const pecas = item.ocupacao;
        // Camadas na mesma ordem do 2D: faixa marrom, salmão um pouco acima (ganha onde
        // dois lotes do arquivo se sobrepõem) e a linha preta por cima de tudo.
        const base = ACIMA_DO_CHAO + (alturaPorGid.get(item.gid) ?? 0);
        for (const trecho of item.linhas) {
          linhas.push(
            new Cesium.GeometryInstance({
              geometry: new Cesium.PolylineGeometry({
                positions: em(trecho, base + 0.25),
                width: 1,
                arcType: Cesium.ArcType.NONE,
                vertexFormat: Cesium.PolylineColorAppearance.VERTEX_FORMAT
              }),
              attributes: { color: corLinha }
            })
          );
        }

        // Lote marrom.
        // Com placas de verdade o salmão (mais alto) cobre o marrom, então o lote vai inteiro,
        // sem buraco: nos lotes grandes cortados pelos quadradinhos o buraco falhava e o
        // marrom cobria tudo (21/12).
        for (const aneisLote of item.lote) {
          faixas.push(
            new Cesium.GeometryInstance({
              geometry: new Cesium.PolygonGeometry({
                polygonHierarchy: new Cesium.PolygonHierarchy(em(aneisLote[0], base)),
                perPositionHeight: true,
                vertexFormat: Cesium.PerInstanceColorAppearance.FLAT_VERTEX_FORMAT
              }),
              attributes: { color: corLote }
            })
          );
        }
        // Miolo salmão: a área de ocupação.
        for (const p of pecas) {
          miolos.push(
            new Cesium.GeometryInstance({
              geometry: new Cesium.PolygonGeometry({
                polygonHierarchy: new Cesium.PolygonHierarchy(em(p[0], base + 0.15)),
                perPositionHeight: true,
                vertexFormat: Cesium.PerInstanceColorAppearance.FLAT_VERTEX_FORMAT
              }),
              attributes: { color: corMiolo }
            })
          );
        }
      }

      const preenchimento = (instancias: Cesium.GeometryInstance[]) =>
        new Cesium.Primitive({
          geometryInstances: instancias,
          appearance: new Cesium.PerInstanceColorAppearance({ flat: true, translucent: false })
        });

      criadas.push(
        preenchimento(faixas),
        preenchimento(miolos),
        new Cesium.Primitive({
          geometryInstances: linhas,
          appearance: new Cesium.PolylineColorAppearance({ translucent: false })
        })
      );
      criadas.forEach((p) => viewer.scene.primitives.add(p));
      viewer.scene.requestRender();
      aoDesenhar(true);
    })().catch((err) => console.error("[TaxaOcupacaoJundiaiLayer] Falha ao desenhar:", err));

    return () => {
      cancelado = true;
      aoDesenhar(false);
      if (viewer.isDestroyed()) return;
      criadas.forEach((p) => viewer.scene.primitives.remove(p));
    };
  }, [viewer, lotes, cor, aoDesenhar, relevo]);

  return null;
}
