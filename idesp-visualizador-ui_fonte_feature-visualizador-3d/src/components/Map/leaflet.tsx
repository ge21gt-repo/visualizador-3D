import {
  FeatureGroup,
  MapContainer as Map,
  MapContainerProps
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./draw-control/legend";

import { useFormContext } from "react-hook-form";
import { BaseMap } from "./base-map";
import { CustomFeatureGroup } from "./feature-group";
import { DefineGlobalState } from "./define-map";
import { StreetSearch } from "./street-search";
import { CustomZoomControl } from "./controls/customZoomControl";
import { CustomScaleControl } from "./controls/customScaleControl";
import { ContextMenu } from "./popup/contextMenu";
import { CreateGeom } from "./edit-geom-simm";
import {
  createContext,
  Dispatch,
  PropsWithChildren,
  SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useLocation } from "react-router-dom";
import { create } from "zustand";
import { CoordinadesSearch } from "./coordinates-search";
import { CoordinatesSearchDMS } from "./coordinates-dms-search";
import { PolylineMeasureControl } from "./polyline-measure-control";
import { useDrawActive, usePolylineActive } from "../../store/mapContextStore";
import { MapfishPrint } from "./mapfish-print";
import { Share } from "./share";
import { MeasureControl } from "./measure-control";
import { ReactDraw } from "./react-draw-control";

export function MapContainer({ children }: PropsWithChildren) {
  const location = useLocation();
  const polylineActive = usePolylineActive();
  const drawActive = useDrawActive();

  const themeId = useMemo(
    () => new URLSearchParams(location.search).get("themeId"),
    [location.search]
  );
  const form = useFormContext();
  const type = form.watch(MAP_TYPE_KEY);

  return (
    <MapPreview key={`viewer.${type}`}>
      {children}
      {drawActive && <ReactDraw />}
      <ModalLongitugionalProfile />
      <MapfishPrint />
      <ContextMenu />
      <StreetSearch />
      <CoordinadesSearch />
      <CoordinatesSearchDMS />
      {polylineActive && <PolylineMeasureControl />}
      {polylineActive && <MeasureControl />}
      <Share />
      {themeId && (
        <FeatureGroup>
          <CreateGeom />
        </FeatureGroup>
      )}
      <BaseMap />
      <div
        style={{ zIndex: 1000 }}
        className="absolute bottom-10 right-0 mr-4 flex flex-col gap-4"
      >
        {/* <PluginsBar /> */}
        <CustomZoomControl />
        <CustomScaleControl />
      </div>
    </MapPreview>
  );
}

export function RenderLayers() {
  return (
    <>
      <CustomFeatureGroup />

      <BaseMap />
    </>
  );
}

import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import { baseType } from "../../service/mock/context-map";
import { TMSTileLayer } from "./feature-group/tms";
import { ModalLongitugionalProfile } from "../ui/side-bar/actions/logintudional-profile";

// AVISO: este projeto NÃO usa o Cesium ion (serviço pago de dados da Cesium).
// O CesiumJS em si não precisa de chave: relevo, nuvem, construções e imagens vêm
// da AWS / do backend próprio, e o Viewer é criado com baseLayer: false.
// Medido em 10/12: com a chave preenchida, zero pedidos aos servidores da Cesium.
// Por isso a linha abaixo, herdada do código original, fica desligada e a variável
// VITE_CESIUM_KEY não é mais necessária. Só religar se algum dado do ion for usado.
// Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_KEY ?? "";
// CESIUM_BASE_URL agora é definido pelo vite-plugin-cesium (vite.config.ts),
// que copia os assets pra dist/cesium e funciona em dev e em build.

// Conjuntos em 3D Tiles publicados pelo backend. Hoje a lista está vazia: o
// relevo vem como terreno (/tiles/terrain), e 3D Tiles fica reservado para as
// EDIFICAÇÕES com atributos que o Renato vai entregar. Para publicar um conjunto,
// basta somar uma linha aqui e a pasta correspondente em tiles-data/ (declarada
// também em CONJUNTOS_DE_TILES no WebConfig.java do backend).
//
// Edificações devem entrar com `visivel: true` e SEM `destaque`: a cor vem do
// próprio dado. `destaque` é uma cor chapada só pra achar geometria sem textura
// durante testes — foi o que gerou a "mancha laranja" do antigo recorte de relevo
// em 3D Tiles, que tapava o terreno e foi removido em 14/09.
const TILESETS_3D: {
  caminho: string;
  rotulo: string;
  destaque?: string;
  visivel: boolean;
}[] = [];

// O viewer nasce antes do relevo: fromUrl é assíncrono e, até terminar, o provider
// é o elipsoide liso. Quem precisa da altura real do chão espera por esta promessa.
const relevosProntos = new WeakMap<Cesium.Viewer, Promise<void>>();

export function esperarRelevo(viewer: Cesium.Viewer) {
  return relevosProntos.get(viewer) ?? Promise.resolve();
}

// Seletor de relevo (PI2-515, reunião de 09/11). O MDS tem telhados e árvores: sobre ele
// aparece só o potencial (laranja), a partir do telhado. O MDT é só o chão: sobre ele as
// construções atuais (cinza) sobem do solo, e o potencial pode empilhar por cima.
// VITE_TERRAIN_URL / VITE_TERRAIN_MDT_URL permitem servir cada um de outro lugar
// (Nginx/CDN); sem elas, vêm do backend, como na máquina do dev.
export type Relevo = "mds" | "mdt";

const ENDERECO_RELEVO: Record<Relevo, string> = {
  mds:
    import.meta.env.VITE_TERRAIN_URL ?? `${import.meta.env.VITE_CONTEXT_URL}/tiles/terrain`,
  mdt:
    import.meta.env.VITE_TERRAIN_MDT_URL ??
    `${import.meta.env.VITE_CONTEXT_URL}/tiles/terrain-mdt`
};

// `null` = nenhum relevo (globo liso, EllipsoidTerrainProvider): escolhido ao clicar
// de novo no card do relevo que já estava ativo (aba Relevo do painel, 24/11).
// `sombreado` = além do relevo, uma camada de hillshade do mesmo modelo cobre o mapa
// na área do relevo (cards "MDS sombreado" / "MDT sombreado").
// `nuvem` = nuvem de pontos LiDAR de Jundiaí no lugar do relevo (card "Nuvem de
// pontos", 26/11): os pontos, já na altitude real, só na área do MDT em malha. Desde
// 01/12 o card liga a nuvem junto com o MDS, e o relevo pode ser desligado à parte.
// 17/12 (Renato): duas nuvens no menu — "normal" (a de sempre, mais leve) e "densa"
// (todos os pontos do LiDAR, mais pesada). `false` = nenhuma nuvem.
export type Nuvem = "normal" | "densa";

export const useRelevo = create<{
  relevo: Relevo | null;
  sombreado: boolean;
  nuvem: Nuvem | false;
  trocando: boolean;
  erro: string | null;
  // 09/12 (Renato): o 3D abre em "Plano" (relevo null, globo liso). O usuário escolhe
  // MDT, MDS ou Nuvem + MDT no menu "Parâmetros de Relevo" do painel Camadas; a escolha
  // continua valendo ao voltar do 2D, até recarregar a página.
}>(() => ({ relevo: null, sombreado: false, nuvem: false, trocando: false, erro: null }));

// ---- Nuvem de pontos (3D Tiles .pnts), 26/11 ------------------------------------
// Gerada dos .laz do IGC por ferramentas_nuvem/construir_nuvem.mjs (PDAL do QGIS +
// script próprio, sem Cesium ion): pintada com a ortofoto de 25 cm, densidade
// cheia num raio de 2 km da estação e 1/4 no resto do município, em pirâmide com
// refinamento ADD (de longe poucos pontos, de perto todos). Servida pelo backend em
// /tiles/nuvem-jundiai (CONJUNTOS_DE_TILES); VITE_NUVEM_URL permite outro endereço.
const ENDERECO_NUVEM: Record<Nuvem, string> = {
  normal:
    import.meta.env.VITE_NUVEM_URL ??
    // recorte_mdt_v1 (26/11): só a área do MDT, 1 de cada 2 pontos do LiDAR (~4,6 pts/m²).
    // A nuvem do município inteiro (1/7, mais rala) continua em nuvem-jundiai/tileset.json.
    `${import.meta.env.VITE_CONTEXT_URL}/tiles/nuvem-jundiai/recorte_mdt_v1/tileset.json`,
  densa:
    import.meta.env.VITE_NUVEM_DENSA_URL ??
    // recorte_mdt_v2 (15/12): mesma área, todos os pontos do LiDAR (~9,3 pts/m², 3,9 GB).
    `${import.meta.env.VITE_CONTEXT_URL}/tiles/nuvem-jundiai/recorte_mdt_v2/tileset.json`
};

// Uma de cada tipo por viewer, carregada só na primeira vez que é escolhida.
// (globalThis.Map: neste arquivo `Map` é o MapContainer do Leaflet.)
type NuvensDoViewer = globalThis.Map<Nuvem, Promise<Cesium.Cesium3DTileset>>;
const nuvensCarregadas = new WeakMap<Cesium.Viewer, NuvensDoViewer>();

// Mostra a nuvem escolhida e esconde a outra (ou as duas, com `false`).
async function aplicarNuvem(viewer: Cesium.Viewer, escolhida: Nuvem | false) {
  if (viewer.isDestroyed()) return;
  let doViewer: NuvensDoViewer | undefined = nuvensCarregadas.get(viewer);
  if (!doViewer) {
    doViewer = new globalThis.Map();
    nuvensCarregadas.set(viewer, doViewer);
  }
  for (const [tipo, promessa] of doViewer) {
    if (tipo === escolhida) continue;
    promessa.then((t) => { if (!viewer.isDestroyed()) t.show = false; }).catch(() => undefined);
  }
  if (!escolhida) return; // nenhuma nuvem: nada a baixar
  let promessa = doViewer.get(escolhida);
  if (!promessa) {
    const lista = doViewer;
    promessa = Cesium.Cesium3DTileset.fromUrl(ENDERECO_NUVEM[escolhida]).then((tileset) => {
      // Atenuação: ponto maior quando a câmera está perto, para não abrir buracos.
      // maximumAttenuation: teto do tamanho do ponto em pixels. Sem ele o Cesium usa
      // o maximumScreenSpaceError e, de perto, os pontos viram "azulejos".
      // Eye-dome lighting DESLIGADO (26/11, Renato): mesmo fraco (0,3) deixava linhas
      // pretas nos morros; com o MDS por baixo, o volume já vem do relevo.
      // maximumScreenSpaceError 8 (padrão 16): troca mais cedo pelos níveis densos,
      // tirando o aspecto de "blocos" ao fundo. Custa mais memória de vídeo.
      tileset.pointCloudShading.attenuation = true;
      tileset.pointCloudShading.maximumAttenuation = 4;
      tileset.pointCloudShading.eyeDomeLighting = false;
      tileset.maximumScreenSpaceError = 8;
      // Só dentro da área do MDT em malha (recorte 6×6 km da estação), que é o chão
      // da nuvem: fora dele o MDT cai para 0 m e a nuvem flutuaria. Margem de ~200 m
      // para longe do paredão da borda do MDT. inverse = recorta o que fica FORA.
      const [oeste, sul, leste, norte] = AREA_DO_RELEVO.mdt;
      const m = 0.002;
      tileset.clippingPolygons = new Cesium.ClippingPolygonCollection({
        polygons: [
          new Cesium.ClippingPolygon({
            positions: Cesium.Cartesian3.fromDegreesArray([
              oeste + m, sul + m, leste - m, sul + m, leste - m, norte - m, oeste + m, norte - m
            ])
          })
        ],
        inverse: true
      });
      if (!viewer.isDestroyed()) viewer.scene.primitives.add(tileset);
      return tileset;
    });
    lista.set(escolhida, promessa);
    promessa.catch(() => lista.delete(escolhida));
  }
  const tileset = await promessa;
  // O menu fica travado enquanto carrega (trocando), então não há troca no meio.
  if (!viewer.isDestroyed()) tileset.show = true;
}

// ---- Relevo sombreado (hillshade), 24/11 ----------------------------------------
// O sombreamento é calculado na hora pelo TiTiler a partir do COG de cada modelo
// (tiles-data/cog), com o algoritmo `hillshade`. Só existe onde há TiTiler
// (VITE_TITILER_SOMBREADO_URL, hoje só na máquina do dev — homologação não tem
// TiTiler). Variável própria, e não a VITE_TITILER_URL: esta também troca a camada
// Ortofoto do painel para o COG local (context-map.ts), que pode não existir.
// Parâmetros medidos em 24/11:
//  - `buffer=3` no endpoint E `buffer:3` no algoritmo: o hillshade precisa dos
//    vizinhos de cada pixel; só com os dois o tile sai com 256 px e cobrindo a área
//    exata do tile (só no algoritmo, saía 250 px; sem buffer, emendas entre tiles);
//  - `resampling`/`reproject` bilinear: o COG está em graus (EPSG:4326) e a
//    reprojeção pelo vizinho mais próximo deixava uma textura de grade no MDT.
// Fora da área com dado o TiTiler responde 404 ou transparente, e o mapa aparece.
const TITILER_URL: string | undefined = import.meta.env.VITE_TITILER_SOMBREADO_URL;
export const sombreadoDisponivel = !!TITILER_URL;

const COG_DO_RELEVO: Record<Relevo, string> = {
  mds: "/data/tiles/cog/mds_jundiai_cog.tif",
  mdt: "/data/tiles/cog/mdt_jundiai_cog.tif"
};

// O sombreamento fica só na área do relevo em uso (bounds do layer.json de cada
// um): o COG do MDT é do município inteiro, mas o relevo MDT em uso é só o recorte
// da estação, e fora dele o chão cai para 0 m.
const AREA_DO_RELEVO: Record<Relevo, [number, number, number, number]> = {
  mds: [-47.0681, -23.3569, -46.7463, -23.0382],
  mdt: [-46.9, -23.222, -46.845, -23.168]
};

const camadasDeSombreado = new WeakMap<Cesium.Viewer, Cesium.ImageryLayer>();
const vigiandoCamadas = new WeakSet<Cesium.Viewer>();

function aplicarSombreado(viewer: Cesium.Viewer, relevo: Relevo | null, sombreado: boolean) {
  if (viewer.isDestroyed()) return;
  const antiga = camadasDeSombreado.get(viewer);
  if (antiga) {
    viewer.imageryLayers.remove(antiga, true);
    camadasDeSombreado.delete(viewer);
  }
  if (!relevo || !sombreado || !TITILER_URL) return;

  const parametros = encodeURIComponent(
    JSON.stringify({ azimuth: 315, angle_altitude: 45, buffer: 3 })
  );
  const camada = viewer.imageryLayers.addImageryProvider(
    new Cesium.UrlTemplateImageryProvider({
      url:
        `${TITILER_URL}/cog/tiles/WebMercatorQuad/{z}/{x}/{y}.png` +
        `?url=${COG_DO_RELEVO[relevo]}&buffer=3&resampling=bilinear&reproject=bilinear` +
        `&algorithm=hillshade&algorithm_params=${parametros}`,
      tilingScheme: new Cesium.WebMercatorTilingScheme(),
      rectangle: Cesium.Rectangle.fromDegrees(...AREA_DO_RELEVO[relevo]),
      maximumLevel: 19
    })
  );
  camadasDeSombreado.set(viewer, camada);
  viewer.imageryLayers.raiseToTop(camada);

  // Quem troca o mapa base adiciona a camada nova por cima; o sombreado volta ao
  // topo para continuar escondendo o mapa na área do relevo.
  if (!vigiandoCamadas.has(viewer)) {
    vigiandoCamadas.add(viewer);
    viewer.imageryLayers.layerAdded.addEventListener(() => {
      const atual = camadasDeSombreado.get(viewer);
      if (atual && !viewer.isDestroyed()) viewer.imageryLayers.raiseToTop(atual);
    });
  }
}

// Um provider por relevo e por viewer: voltar a um relevo já aberto não baixa o índice de novo.
const provedoresDeRelevo = new WeakMap<
  Cesium.Viewer,
  Partial<Record<Relevo, Promise<Cesium.CesiumTerrainProvider>>>
>();

function carregarRelevo(viewer: Cesium.Viewer, relevo: Relevo) {
  let porRelevo = provedoresDeRelevo.get(viewer);
  if (!porRelevo) {
    porRelevo = {};
    provedoresDeRelevo.set(viewer, porRelevo);
  }
  let promessa = porRelevo[relevo];
  if (!promessa) {
    promessa = Cesium.CesiumTerrainProvider.fromUrl(ENDERECO_RELEVO[relevo], {
      requestVertexNormals: true
    });
    porRelevo[relevo] = promessa;
    promessa.catch(() => delete porRelevo![relevo]);
  }
  return promessa;
}

// Altura do chão num ponto, pelo relevo dado. Globo liso, falha ou ponto sem dado = 0 m.
async function alturaDoChao(relevo: Cesium.TerrainProvider, ponto: Cesium.Cartographic) {
  if (relevo instanceof Cesium.EllipsoidTerrainProvider) return 0;
  try {
    const [amostra] = await Cesium.sampleTerrainMostDetailed(relevo, [
      Cesium.Cartographic.clone(ponto)
    ]);
    return Number.isFinite(amostra?.height) ? amostra.height : 0;
  } catch {
    return 0;
  }
}

// Folga mínima da câmera sobre o chão novo, em metros.
const FOLGA_DA_CAMERA = 30;

// O Cesium não deixa a câmera passar do chão, mas logo depois da troca ele ainda usa o chão
// ANTIGO: ao descer para o globo liso, empurrava a câmera de volta para ~719 m. A trava fica
// suspensa até o chão liso ser desenhado (ou por 5 s, no máximo).
const suspensas = new WeakSet<Cesium.Viewer>();
function suspenderColisaoAteOChaoLiso(viewer: Cesium.Viewer) {
  if (suspensas.has(viewer)) return;
  suspensas.add(viewer);
  const { scene, camera } = viewer;
  const controle = scene.screenSpaceCameraController;
  controle.enableCollisionDetection = false;
  const inicio = Date.now();
  const parar = scene.postRender.addEventListener(() => {
    const chao = scene.globe.getHeight(camera.positionCartographic);
    const pronto = chao !== undefined && Math.abs(chao) < 20;
    if (!pronto && Date.now() - inicio < 5000) return;
    parar();
    suspensas.delete(viewer);
    controle.enableCollisionDetection = true;
  });
}

// Troca o provider levando a câmera junto (22/12, Renato). No globo liso o chão é 0 m e em
// Jundiaí o MDT/MDS fica a ~700 m: sem isto, chegar perto "Sem Relevo" e escolher o MDT
// deixava a câmera embaixo do chão e a tela preta (medido: câmera 601 m, chão 744 m). A
// câmera sobe ou desce o mesmo tanto que o chão no centro da tela, e a vista fica igual.
// Entre MDS e MDT o chão é o mesmo: ali só vale a folga mínima.
async function aplicarProvider(viewer: Cesium.Viewer, novo: Cesium.TerrainProvider) {
  if (viewer.isDestroyed()) return;
  const { camera, scene, canvas } = viewer;
  const antigo = viewer.terrainProvider;
  const liso = (p: Cesium.TerrainProvider) => p instanceof Cesium.EllipsoidTerrainProvider;

  const raio = camera.getPickRay(
    new Cesium.Cartesian2(canvas.clientWidth / 2, canvas.clientHeight / 2)
  );
  const alvo = raio && scene.globe.pick(raio, scene);
  const centro = alvo
    ? Cesium.Cartographic.fromCartesian(alvo)
    : Cesium.Cartographic.clone(camera.positionCartographic);

  const [antes, depois, sobACamera] = await Promise.all([
    alturaDoChao(antigo, centro),
    alturaDoChao(novo, centro),
    alturaDoChao(novo, camera.positionCartographic)
  ]);
  if (viewer.isDestroyed()) return;
  viewer.terrainProvider = novo;

  const onde = camera.positionCartographic;
  const desnivel = liso(antigo) !== liso(novo) ? depois - antes : 0;
  const altura = Math.max(onde.height + desnivel, sobACamera + FOLGA_DA_CAMERA);
  if (Math.abs(altura - onde.height) < 1) return;
  if (altura < onde.height) suspenderColisaoAteOChaoLiso(viewer);
  camera.setView({
    destination: Cesium.Cartesian3.fromRadians(onde.longitude, onde.latitude, altura),
    orientation: { heading: camera.heading, pitch: camera.pitch, roll: camera.roll }
  });
}

// Aplica o relevo e só depois avisa quem depende dele (as construções reamostram a base):
// quando `relevo` muda no store, esperarRelevo já devolve o provider novo.
export async function trocarRelevo(
  viewer: Cesium.Viewer,
  relevo: Relevo | null,
  sombreado = false,
  nuvem: Nuvem | false = false
) {
  if (viewer.isDestroyed()) return;
  // Nuvem e relevo são independentes (01/12, Renato): o card da nuvem liga a nuvem
  // junto com o MDS, mas o card do MDS (ou de outro relevo) desliga ou troca só o
  // relevo, e a nuvem continua. Quem decide as combinações é o board.tsx.
  // A nuvem segue recortada na área do MDT em malha (aplicarNuvem).
  sombreado = sombreado && relevo !== null;
  const aplicado =
    relevo === null
      ? aplicarProvider(viewer, new Cesium.EllipsoidTerrainProvider())
      : carregarRelevo(viewer, relevo).then((provider) => aplicarProvider(viewer, provider));
  relevosProntos.set(
    viewer,
    aplicado.catch(() => undefined)
  );
  useRelevo.setState({ trocando: true, erro: null });
  try {
    await aplicado;
    aplicarSombreado(viewer, relevo, sombreado);
    await aplicarNuvem(viewer, nuvem);
    useRelevo.setState({ relevo, sombreado, nuvem, trocando: false });
  } catch (err) {
    const nome = nuvem === "densa" ? "Nuvem de pontos densa" : nuvem ? "Nuvem de pontos" : `Relevo ${relevo?.toUpperCase() ?? "liso"}`;
    console.error(`Falha ao carregar: ${nome}`, err);
    useRelevo.setState({
      trocando: false,
      erro: `${nome} indisponível neste ambiente.`
    });
  }
}

function initCesium(
  { divName }: { divName: string | HTMLDivElement },
  setViewer: Dispatch<SetStateAction<Cesium.Viewer | null>>
) {
  if (!divName) return;
  setViewer((old) => {
    if (old) return old;

    const viewer = new Cesium.Viewer(divName, {
      timeline: true,
      baseLayerPicker: false,
      animation: true,
      infoBox: false,
      selectionIndicator: false,
      fullscreenButton: false,
      geocoder: false,
      homeButton: false,
      navigationHelpButton: false,
      sceneModePicker: false,
      // Sem isso o Viewer cria sozinho uma camada base de Bing via Cesium ion.
      // Hoje ela não chega a buscar nada (VITE_CESIUM_KEY vazio faz a requisição
      // falhar antes de sair), mas fica uma dependência latente do ion num
      // projeto cuja regra é justamente não depender dele: basta alguém
      // preencher a variável pro app passar a bater no servidor da Cesium.
      // A camada de imagem de verdade quem monta é o CesiumBaseMap, a partir
      // do painel de camadas base.
      baseLayer: false,
      creditContainer: "cesium-credit"
    });

    // Sombreamento pela posição do sol DESLIGADO (24/11, a pedido do Renato).
    // Com ele ligado, o mapa mudava de claridade ao trocar o relevo: o MDT tem
    // normais de vértice (octvertexnormals) e era sombreado pelo sol, o MDS não
    // tem e ficava claro. Medido sobre Jundiaí às 16h: MDS 225, MDT 170 de brilho
    // médio na tela; desligado, os dois 225. E como o sol segue o relógio real,
    // a diferença ainda variava com a hora do dia. Custo: as encostas do MDT
    // perdem o sombreamento. Para religar com os dois iguais, o MDS teria de ser
    // gerado com normais (ctb-tile -N), como o MDT.
    viewer.scene.globe.enableLighting = false;
    // Impede que geometria atrás de um morro apareça atravessando o terreno.
    viewer.scene.globe.depthTestAgainstTerrain = true;

    // Sem terrainProvider explícito, o Cesium cai no elipsoide liso padrão
    // (relevo "achatado" mesmo em modo 3D). Relevo real self-hosted (v11) —
    // gerado a partir do LiDAR próprio via tools/terrain-pipeline, servido
    // pelo próprio backend em /tiles/terrain — não depende mais do Cesium
    // World Terrain (Cesium ion), que exige conta paga pra uso
    // governamental/comercial. fromUrl() é o método correto desde o Cesium
    // 1.104 (o construtor direto está deprecated).
    //
    // Os endereços ficam em ENDERECO_RELEVO (VITE_TERRAIN_URL e
    // VITE_TERRAIN_MDT_URL), para servir o relevo de outro lugar (Nginx/CDN, a
    // caixa "HTTP / Nginx / CDN" da arquitetura proposta em 28/10) sem passar
    // pelo backend Java. Ao voltar ao 3D, abre no relevo que estava escolhido.
    // Se o usuário tinha desligado o relevo (nenhum), fica no elipsoide liso.
    // Se estava com o relevo sombreado, o hillshade volta junto.
    const { relevo: relevoInicial, sombreado: sombreadoInicial, nuvem: nuvemInicial } =
      useRelevo.getState();
    aplicarSombreado(viewer, relevoInicial, sombreadoInicial);
    // Se estava com a nuvem de pontos, ela volta junto, com o relevo que estava escolhido.
    if (nuvemInicial) void aplicarNuvem(viewer, nuvemInicial).catch((err) =>
      console.error("Falha ao carregar a nuvem de pontos:", err)
    );
    relevosProntos.set(
      viewer,
      relevoInicial === null
        ? Promise.resolve()
        : carregarRelevo(viewer, relevoInicial)
            .then((terrainProvider) => {
              if (!viewer.isDestroyed()) viewer.terrainProvider = terrainProvider;
            })
            .catch((err) => {
              console.error("Falha ao carregar o relevo self-hosted, mantendo elipsoide liso:", err);
            })
    );

    // Conjuntos em 3D Tiles, carregados como primitives separados do
    // terrainProvider acima (que serve o relevo quantized-mesh). Os dois
    // coexistem sem conflito: o terrainProvider dá a elevação do globo, cada
    // tileset é geometria própria desenhada por cima. Servidos pelo mesmo
    // backend em /tiles/<caminho>/ (WebConfig.java), sem Cesium ion.
    //
    // Vários tilesets na mesma cena é justamente a vantagem do 3D Tiles sobre
    // o quantized-mesh, que exigiria um "tapete" único cobrindo tudo: cada um
    // é um objeto independente, com sua própria origem local e transform.
    //
    // Os desligados (`visivel: false`) continuam sendo carregados de propósito:
    // isso mantém o caminho de código exercitado (se o tileset quebrar, o erro
    // aparece no console), e ligar de volta é só trocar a flag — sem precisar
    // mexer aqui.
    TILESETS_3D.forEach(({ caminho, rotulo, destaque, visivel }) => {
      Cesium.Cesium3DTileset.fromUrl(
        `${
          import.meta.env.VITE_TILESETS_URL ??
          `${import.meta.env.VITE_CONTEXT_URL}/tiles`
        }/${caminho}/tileset.json`
      )
        .then((tileset) => {
          if (viewer.isDestroyed()) return;
          tileset.show = visivel;
          if (destaque) {
            tileset.style = new Cesium.Cesium3DTileStyle({ color: destaque });
          }
          viewer.scene.primitives.add(tileset);
        })
        .catch((err) => {
          console.error(`Falha ao carregar o tileset 3D Tiles (${rotulo}):`, err);
        });
    });

    return viewer;
  });
}

// Altura mínima acima do CHÃO em que a câmera pode parar ao enquadrar um bbox.
const MARGEM_ACIMA_DO_TERRENO = 150;

async function handleBbox(
  map: Cesium.Viewer | null,
  bbox: number[][] | undefined,
  continuaValido: () => boolean
) {
  if (!map || !bbox) return;

  // Sem esperar, a amostra abaixo falha com o elipsoide e o chão vira 0 m: ao ligar
  // o globo com o 2D aproximado, a câmera nascia colada no relevo (medido: 1 m acima
  // do chão no Jundiaí Shopping). Fora da área do relevo o chão é 0 m de fato, e por
  // isso o defeito não aparecia, por exemplo, em Belo Horizonte.
  await esperarRelevo(map);
  if (map.isDestroyed() || !continuaValido()) return;

  const retangulo = Cesium.Rectangle.fromDegrees(...[...bbox].flat().reverse());
  const centro = Cesium.Rectangle.center(retangulo);

  // A altura que o Cesium escolhe pra enquadrar um retângulo é contada a partir
  // do elipsoide (grosso modo, o nível do mar) — não do chão. Num recorte
  // pequeno, como o de um endereço, essa altura é de algumas centenas de
  // metros; sobre terreno alto isso deixa a câmera ENTERRADA. Medido em
  // Jundiaí: enquadramento a 259m, terreno a ~760m — 500m abaixo do solo.
  // Por isso somamos a altitude real do terreno no centro do recorte.
  const enquadramento = Cesium.Cartographic.fromCartesian(
    map.camera.getRectangleCameraCoordinates(retangulo)
  );

  let solo = 0;
  try {
    const [amostra] = await Cesium.sampleTerrainMostDetailed(
      map.terrainProvider,
      [Cesium.Cartographic.clone(centro)]
    );
    solo = amostra?.height ?? 0;
  } catch {
    // Terreno ainda não disponível (ou provider liso): usa o que já estiver
    // carregado no globo, e no pior caso 0 — que é o comportamento antigo.
    solo = map.scene.globe.getHeight(centro) ?? 0;
  }

  if (map.isDestroyed() || !continuaValido()) return;

  map.camera.flyTo({
    destination: Cesium.Cartesian3.fromRadians(
      centro.longitude,
      centro.latitude,
      Math.max(enquadramento.height, 0) + solo + MARGEM_ACIMA_DO_TERRENO
    ),
    duration: 0
  });
}
function hendleTimeline(map: Cesium.Viewer | null, withClock: boolean) {
  if (!map) return;
  map.timeline.container.style.display = withClock ? "block" : "none";
  map.animation.container.style.display = withClock ? "block" : "none";
  map.animation.container.style.marginLeft = "60px";
  map.animation.container.style.zIndex = "9999";
}
// O viewer do Cesium também é publicado aqui, fora da árvore do React.
// Motivo: o CesiumContext abaixo envolve apenas o container do mapa, e as
// ferramentas 3D da BARRA LATERAL (leitura de altitude/tiles e seleção de
// área) ficam fora dele. Em vez de subir o provider até o App inteiro — que
// mexeria na renderização do 2D —, quem precisa do viewer assina este store.
export const useViewer3D = create<{
  viewer: Cesium.Viewer | null;
  setViewer: (viewer: Cesium.Viewer | null) => void;
}>((set) => ({
  viewer: null,
  setViewer: (viewer) => set({ viewer })
}));

function useCesium(divName: string | HTMLDivElement) {
  const form = useFormContext();
  const bbox = form.watch("map-extent");
  const withClock = form.watch(MAP_CLOCK_KEY);
  const [cesium, setCesium] = useState<Cesium.Viewer | null>(null);
  const setViewer = useViewer3D((estado) => estado.setViewer);

  useEffect(() => initCesium({ divName }, setCesium), [divName, cesium]);
  useEffect(() => {
    setViewer(cesium);
    return () => setViewer(null);
  }, [cesium, setViewer]);
  // handleBbox virou async (consulta a altitude do terreno antes de posicionar
  // a câmera). O useEffect não pode devolver uma Promise — só uma função de
  // limpeza — por isso o void.
  useEffect(() => {
    let valido = true;
    void handleBbox(cesium, bbox, () => valido);
    return () => {
      valido = false;
    };
  }, [bbox, cesium]);
  useEffect(() => hendleTimeline(cesium, withClock), [cesium, withClock]);
  return {
    cesium
  };
}

const CesiumContext = createContext<Cesium.Viewer | null>(null);
export const useCesiumContext = () => useContext(CesiumContext);

export const MAP_TYPE_KEY = "map-type";
export const MAP_CLOCK_KEY = "map-clock-enable";

export function CesiumBaseMap() {
  const form = useFormContext();
  const bases = form.watch("bases") || [];
  let [baseMap]: baseType[] = bases.filter((b: any) => b.active);
  if (!baseMap) {
    baseMap = bases[0];
  }
  // Sem base válida (ex.: form ainda não populado com o contexto — janela
  // entre o mount e o fallback do GetContextMap resolver), não renderiza
  // nada em vez de passar `undefined` pro TMSCesiumLayer: sem isso o
  // Cesium.UrlTemplateImageryProvider lança DeveloperError (url required)
  // e derruba a árvore de render do modo 3D inteira.
  if (!baseMap?.url) return null;

  return <TMSTileLayer {...baseMap} />;
}

export function CesiumPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const viewer = useCesium("cesium-container");

  return (
    <CesiumContext.Provider value={viewer.cesium}>
      <div className="w-full h-full bg-red-200" id="cesium-container" ref={ref}>
        <CesiumBaseMap />
        <CustomFeatureGroup />
        <span id="cesium-credit" className="hidden" />
      </div>
    </CesiumContext.Provider>
  );
}

CesiumPreview.displayName = "CesiumPreview";

export const useMapType = () => {
  const form = useFormContext();
  const type = form.watch(MAP_TYPE_KEY);

  return { type, isCesium: type === CesiumPreview.displayName };
};

export function MapPreview({
  children,
  ...mapProps
}: PropsWithChildren<MapContainerProps>) {
  const form = useFormContext();
  const bbox = form.watch("map-extent");
  const type = useMapType();

  if (type.isCesium) return <CesiumPreview />;

  return (
    <Map
      bounds={bbox}
      zoomControl={false}
      attributionControl={false}
      className="z-0"
      center={[0, 0]}
      zoom={1}
      {...mapProps}
    >
      {children}
      <DefineGlobalState />
      <RenderLayers />
    </Map>
  );
}
