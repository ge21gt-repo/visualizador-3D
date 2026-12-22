import { BASE_PATH } from "../../constants/base-path";
export const cswLayerPreservacao = {
  type: "csw",
  id: "{7955505F-4F13-47DE-9930-5886319ACB6C}",
  url: `${import.meta.env.VITE_IDESP_URL}geonetwork/srv/eng/csw`,
};

export const cswLayer: {
  type: string;
  id: string;
  url: string;
  layerName?: string;
} = {
  type: "csw",
  id: "{919559C1-EABB-4B12-BD17-7189FF2E33D0}",
  url: `${import.meta.env.VITE_IDESP_URL}geonetwork/srv/eng/csw`,
};
export type cswLayerType = typeof cswLayer;

export const satelite = {
  baseName: "Satélite",
  type: "tms",
  active: true,
  url: "https://www.google.cn/maps/vt?lyrs=s@189&gl=cn&x={x}&y={y}&z={z}",
};

export const hibrido = {
  baseName: "Híbrido",
  type: "tms",
  url: "https://www.google.cn/maps/vt?lyrs=y@189&gl=cn&x={x}&y={y}&z={z}",
};

export const road = {
  baseName: "Estradas",
  type: "tms",
  url: "https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}",
};

export const terrain = {
  baseName: "Terreno",
  type: "tms",
  url: "https://www.google.cn/maps/vt?lyrs=p@189&gl=cn&x={x}&y={y}&z={z}",
};

export const opentopomap = {
  baseName: "OpenTopoMap",
  type: "tms",
  url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
};

export const openstreet = {
  baseName: "OpenStreetMap",
  type: "tms",
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
};

export const empty = {
  baseName: "Vazio",
  type: "empty",
  url: "",
};

// A ortofoto de Jundiaí não é mais mapa base: virou camada da pasta 3D (ver
// camadaOrtofoto, mais abaixo), ligada e desligada no painel como as
// construções. SBC foi descartada do projeto em 10/09 — a base "Ortofoto SBC"
// e a pirâmide /tiles/imagery que existiam aqui saíram junto.

export const findBaseName = (url: string) => {
  return bases.find((base) => base.url === url);
};

export type baseType = typeof satelite;

export const bases = [openstreet, hibrido, opentopomap, empty];

// [[norte, leste], [sul, oeste]] — extensão aproximada do estado de SP, onde o
// 2D e o 3D abrem quando o contexto não traz extensão própria.
export const EXTENSAO_ESTADO_SP = [
  [-19.8, -44.2],
  [-25.3, -53.1]
];

export const emptyFolder = {
  title: "Clique para editar o nome da pasta",
  open: true,
  folder: "Folder",
};

export const layer = {
  service: cswLayer,
  tileLayer: "WMSTileLayer",
  visibility: "VisibleIcon",
  options: {
    sldBody: "",
    styles: "",
    opacity: Math.random() * 100,
    visible: Math.random() >= 0.5,
    itemProperties: {
      open: true,
      component: "ItemProperties",
    },
    actions: [
      "ShareItem",
      "DownloadItem",
      // 'LinkItem',
      // 'BookmarkItem',
      "InfoItem",
      // 'TrashItem'
    ],
  },
  folderItem: "FolderItem",
};

export type layerType = typeof layer;

export const folderCsw = {
  title: "CSW Folder",
  open: true,
  folder: "Folder",
  layers: [
    layer,
    {
      service: cswLayerPreservacao,
      tileLayer: "WMSTileLayer",
      visibility: "VisibleIcon",
      options: {
        opacity: Math.random() * 100,
        visible: Math.random() >= 0.5,
        itemProperties: {
          open: true,
          component: "ItemProperties",
        },
        actions: [
          "ShareItem",
          "DownloadItem",
          "LinkItem",
          "BookmarkItem",
          "InfoItem",
          "TrashItem",
        ],
      },
      mapLayer: "WebFeatureService",
      folderItem: "FolderItem",
    },
  ],
};

export const folderGeoserver = {
  title: "Geoserver Folder",
  open: false,
  folder: "Folder",
  layers: [
    {
      visibility: "VisibleIcon",
      tileLayer: "WMSTileLayer",
      service: {
        type: "ows",
        url: "https://geo.sigloconsult.com.br/geoserver/pmsbc/lotes/ows?service=wms&version=1.3.0&request=GetCapabilities",
      },
      options: {
        opacity: Math.random() * 100,
        visible: Math.random() >= 0.5,
        itemProperties: {
          open: false,
          component: "ItemProperties",
        },
        actions: [
          "Share",
          "DownloadItem",
          // 'LinkItem',
          // 'BookmarkItem',
          "InfoItem",
          "TrashItem",
        ],
      },
      folderItem: "FolderItem",
    },
  ],
};

export const sideBar = {
  logo: "/visualizador-ui/assets/logoIGC.svg",
  actions: {
    top: ["CatalogAction"],
    middle: [
      "SaveContextBtn",
      "CesiumToggle",
      // Ferramentas que só existem no 3D (elas mesmas se escondem no 2D):
      // leitura de altitude/tile/nível de detalhe e seleção de área com soma
      // do potencial construtivo.
      "Info3DBtn",
      "SelecaoPotencialBtn",
      "DrawShapesBtn",
      "PrintContextBtn",
      "PolylineMeasure",
      "Share",
      "AnnotationsBtn",
      "UploadGeoserverLayer",
      "DialogBtn",
      "LongitugionalProfile",
      "ContextInfoBtn"
    ],
    bottom: ["UserMenu"],
  },
};

export type sideBarType = typeof sideBar;

export function makeLayer(service: any) {
  if (service.type === "drawer-ge-wfs") return makeGeLayer(service);
  if (service.type === "annotations") return makeAnnotatinLayer(service);
  if (service.type === "dialogs") return makeDialogLayer(service);
  if (service.type === "3d") return makeThreeDLayer(service);
  if (service.type === "xyz") return makeXyzLayer(service);
  return makeLayerDefault(service);
}

// Camada de quadradinhos prontos {z}/{x}/{y}.png (tipo "XYZ (AWS)" da janela
// Adicionar Camada, 10/12): não tem servidor de mapas nem GetCapabilities, então
// nome e URL vêm do próprio formulário. `relevo` ("mds" | "mdt"), quando presente,
// vincula a camada a um relevo do 3D: ao ligá-la, o relevo troca para ele
// (ver FolderItem). Começa desligada, como as outras camadas da pasta 3D.
export const makeXyzLayer = (service: any) => {
  const relevo = service.relevo === "mds" || service.relevo === "mdt" ? service.relevo : undefined;
  return {
    visibility: "VisibleIcon",
    tileLayer: "XYZTileLayer",
    service: {
      ...service,
      type: "xyz",
      title: service.name || service.title,
      relevo
    },
    options: {
      opacity: 100,
      visible: false,
      itemProperties: { open: false },
      actions: []
    },
    folderItem: "FolderItem"
  };
};

// Edificações 3D (GeoJSON com altura, gerado pelo upload em
// api/upload/layer3d) — só existe/renderiza em modo Cesium, ver
// Cesium3DBuildingsLayer.
export const makeThreeDLayer = (service: any) => ({
  visibility: "VisibleIcon",
  tileLayer: "Cesium3DBuildingsLayer",
  service,
  options: {
    visible: true,
    itemProperties: {
      open: false
    },
    actions: []
  },
  folderItem: "FolderItem"
});

// Edificações da Ana: recorte de ~1 km em volta da Estação Jundiaí (Edif_Recorte_1km,
// metodologia revisada em 05/11, com o gabarito Limite_H), convertido por
// jundiai/tools/converter_edificacoes_ana.ps1. As duas camadas abaixo e a
// ferramenta de seleção da barra lateral usam o MESMO arquivo, lido uma vez só
// (service/edificacoes.ts). Começam DESLIGADAS: só aparecem quando ligadas no
// painel Camadas, sem subir junto com o relevo.
//
// O nome leva versão por causa do cache de 30 dias (v2 = raio de 1 km de
// setembro; v3 = recorte da Ana com Limite_H). VITE_EDIFICACOES_URL permite
// servir o arquivo de outro lugar (Nginx/CDN) no ambiente do IDESP; sem ela,
// vem do backend, como na máquina do dev.
export const EDIFICACOES_JUNDIAI_URL =
  import.meta.env.VITE_EDIFICACOES_URL ??
  `${import.meta.env.VITE_CONTEXT_URL}/tiles/edificacoes-jundiai/edificacoes_recorte_ana_v3.geojson`;

function makeCamadaEdificacoes(id: string, name: string, modo: "atual" | "basico" | "potencial") {
  const layer = makeThreeDLayer({
    type: "3d",
    id,
    name,
    title: name,
    url: EDIFICACOES_JUNDIAI_URL,
    modo
  });
  return {
    ...layer,
    tileLayer: "EdificacoesJundiaiLayer",
    options: { ...layer.options, visible: false }
  };
}

// Cinza: a altura praticada (Alt_Atual), subindo do chão. Só com o relevo MDT:
// o MDS já contém o prédio, e o bloco cinza ficaria em cima do próprio telhado.
export const edificacoesJundiai = makeCamadaEdificacoes(
  "edificacoes-jundiai-atual",
  "Construções atuais — Jundiaí",
  "atual"
);

// Azul (27/11, Renato): o que ainda cabe até o CA básico (Alt_CA_Bas), com as
// mesmas regras do máximo (gabarito, "null não mexe", negativo = 0).
export const potencialCaBasicoJundiai = makeCamadaEdificacoes(
  "edificacoes-jundiai-basico",
  "Potencial CA básico — Jundiaí",
  "basico"
);

// Laranja: o que ainda cabe até o CA máximo, cortado no gabarito (vermelho
// quando o corte acontece). No MDS sobe do telhado; no MDT empilha sobre o cinza.
export const potencialCaMaximoJundiai = makeCamadaEdificacoes(
  "edificacoes-jundiai-potencial",
  "Potencial CA máximo — Jundiaí",
  "potencial"
);

// Taxa de Ocupação (17/12, Renato): contorno de cada lote (preto) e, dentro dele, o
// lote encolhido com área = Area_TO (Area_lote x TO), em salmão. Arquivo gerado por
// ferramentas_1/gerar_taxa_ocupacao.py a partir dos lotes da Ana. Começa desligada.
// VITE_LOTES_URL permite servir o arquivo de outro lugar (AWS/CDN).
export const LOTES_TAXA_OCUPACAO_URL =
  import.meta.env.VITE_LOTES_URL ??
  `${import.meta.env.VITE_CONTEXT_URL}/tiles/edificacoes-jundiai/lotes_taxa_ocupacao_v1.geojson`;

// O desenho usa os mesmos lotes em quadradinhos vetoriais (MVT, z12–18, gerados do GeoJSON acima
// com o ogr2ogr do QGIS): o navegador só desenha o pedaço da tela, com os atributos de cada
// lote preservados. O GeoJSON acima só é a origem deles. VITE_LOTES_MVT_URL = modelo {z}/{x}/{y}.
export const LOTES_TAXA_OCUPACAO_MVT_URL =
  import.meta.env.VITE_LOTES_MVT_URL ??
  `${import.meta.env.VITE_CONTEXT_URL}/tiles/edificacoes-jundiai/lotes_taxa_ocupacao_mvt_v1/{z}/{x}/{y}.pbf`;

export const taxaOcupacaoJundiai = (() => {
  const layer = makeThreeDLayer({
    type: "3d",
    id: "lotes-taxa-ocupacao-jundiai",
    name: "Taxa de Ocupação — Jundiaí",
    title: "Taxa de Ocupação — Jundiaí",
    url: LOTES_TAXA_OCUPACAO_URL
  });
  return {
    ...layer,
    service: {
      ...layer.service,
      mvtUrl: LOTES_TAXA_OCUPACAO_MVT_URL,
      // metadata.json dos quadradinhos: área com dado e zooms gerados.
      limites: [-46.8843, -23.2127, -46.8575, -23.1857],
      zoomMin: 12,
      zoomMax: 18
    },
    tileLayer: "TaxaOcupacaoJundiaiLayer",
    options: { ...layer.options, visible: false }
  };
})();

// Ortofoto como camada do painel, começando desligada como as construções. A
// fonte depende do ambiente:
// - com VITE_TITILER_URL (só na máquina do dev): o nosso COG de Jundiaí (33
//   folhas do IGC a 0,25 m, tiles-data/cog), servido pelo TiTiler do
//   docker-compose do backend;
// - sem ele (dev e homologação do IDESP): o mosaico de ortofotos 2023–24 que o
//   próprio IDESP já publica no GeoServer. Reunião de 28/10: ortofoto é COG
//   publicado no GeoServer como WMS/WMTS. O mosaico cobre o estado inteiro com
//   a mesma nitidez do nosso COG (~25 cm), mas é outro voo. Para apontar para
//   outro GeoServer ou camada (ex.: o nosso COG, quando publicado lá), basta
//   VITE_ORTOFOTO_WMS_URL e VITE_ORTOFOTO_WMS_LAYER.
const ORTOFOTO_WMS_URL =
  import.meta.env.VITE_ORTOFOTO_WMS_URL ??
  "https://www.idesp.sp.gov.br/geoimage/idesp_raster/wms";
const ORTOFOTO_WMS_LAYER =
  import.meta.env.VITE_ORTOFOTO_WMS_LAYER ?? "ORTOFOTOS_SP_2023_2024";

function makeCamadaOrtofoto() {
  const opcoes = {
    opacity: 100,
    visible: false,
    itemProperties: { open: false },
    actions: []
  };
  if (import.meta.env.VITE_TITILER_URL) {
    return {
      visibility: "VisibleIcon",
      tileLayer: "XYZTileLayer",
      service: {
        type: "xyz",
        id: "ortofoto-jundiai-cog",
        name: "Ortofoto Jundiaí (COG)",
        title: "Ortofoto Jundiaí (COG)",
        url: `${import.meta.env.VITE_TITILER_URL}/cog/tiles/WebMercatorQuad/{z}/{x}/{y}.png?url=/data/tiles/cog/ortofoto_jundiai_cog.tif`
      },
      options: opcoes,
      folderItem: "FolderItem"
    };
  }
  return {
    visibility: "VisibleIcon",
    tileLayer: "WMSTileLayer",
    service: {
      type: "ows",
      id: "ortofoto-idesp-wms",
      name: "Ortofoto 2023–24 (IDESP)",
      title: "Ortofoto 2023–24 (IDESP)",
      url: `${ORTOFOTO_WMS_URL}?service=wms&version=1.3.0&request=GetCapabilities`,
      layerName: ORTOFOTO_WMS_LAYER
    },
    options: opcoes,
    folderItem: "FolderItem"
  };
}

export const camadaOrtofoto = makeCamadaOrtofoto();

// Relevo sombreado (hillshade) do MDS e do MDT, 10/12 (Renato): quadradinhos XYZ
// prontos, gerados por arquivos para aws/hillshade/gerar_sombreado.ps1 e publicados
// na AWS. As URLs vêm SÓ do ambiente (VITE_SOMBREADO_MDS_URL / _MDT_URL, nos .env,
// fora do git): o endereço tem um trecho de acesso e o repositório da GE21 é público.
// Sem a variável, o item não existe. Ao ligar, o relevo do 3D troca para o mesmo
// modelo (service.relevo). `limites` e os zooms evitam pedir imagens onde não há
// dado (a AWS responde 403 fora da área); são as áreas de AREA_DO_RELEVO (leaflet.tsx).
function makeCamadaSombreado(
  relevo: "mds" | "mdt",
  url: string | undefined,
  limites: [number, number, number, number],
  zoomMax: number
) {
  if (!url) return null;
  const nome = relevo === "mds" ? "MDS sombreado — Jundiaí" : "MDT sombreado — Jundiaí";
  return makeXyzLayer({
    type: "xyz",
    id: `sombreado-${relevo}-jundiai`,
    name: nome,
    url,
    relevo,
    limites,
    zoomMin: 8,
    zoomMax
  });
}

export const camadaSombreadoMds = makeCamadaSombreado(
  "mds",
  import.meta.env.VITE_SOMBREADO_MDS_URL,
  [-47.0681, -23.3569, -46.7463, -23.0382],
  17
);

export const camadaSombreadoMdt = makeCamadaSombreado(
  "mdt",
  import.meta.env.VITE_SOMBREADO_MDT_URL,
  // 17/12: sombreado do MDT do município inteiro (antes: só o recorte da estação,
  // [-46.9, -23.222, -46.845, -23.168]).
  [-47.133, -23.38, -46.745, -22.995],
  18
);

// Hidrografia do IGC (trechos de drenagem de 2010 e 2024), indicada pela Ana em
// 09/11. O DataGEO só oferece esse dado por WMS: lá o WFS está desligado, por
// isso o vetor não pode ser baixado. A capabilities pedida é a da própria
// camada (~7 KB), não a do serviço inteiro (~430 KB).
const HIDROGRAFIA_WMS_URL =
  "https://datageo.ambiente.sp.gov.br/geoserver/datageowms/HD_Trecho_Drenagem_2010_2024/ows";

export const camadaHidrografia = {
  visibility: "VisibleIcon",
  tileLayer: "WMSTileLayer",
  service: {
    type: "ows",
    id: "hidrografia-igc-datageo",
    name: "Hidrografia (IGC)",
    title: "Hidrografia (IGC)",
    url: `${HIDROGRAFIA_WMS_URL}?service=wms&version=1.3.0&request=GetCapabilities`,
    layerName: "HD_Trecho_Drenagem_2010_2024"
  },
  options: {
    opacity: 100,
    visible: false,
    itemProperties: { open: false },
    actions: []
  },
  folderItem: "FolderItem"
};

// Estação de trem (22/12, Renato): modelo genérico do Danilo (Train_station.fbx) convertido
// para GLB, com a escala e rotação próxima da que ele usou na Unity (1° a mais).
// Posição e rumo: trilhos do modelo sobre os trilhos da ortofoto, conferidos nas duas pontas.
// VITE_ESTACAO_URL permite servir o arquivo de outro lugar (AWS/CDN); sem ela, sai de
// public/modelos, que fica fora do git (é dado, não código).
export const estacaoTremJundiai = (() => {
  const layer = makeThreeDLayer({
    type: "3d",
    id: "estacao-trem-jundiai",
    name: "Estação de trem — Jundiaí",
    title: "Estação de trem — Jundiaí",
    url:
      import.meta.env.VITE_ESTACAO_URL ??
      `${window.location.origin}${BASE_PATH}/modelos/estacao_jundiai_v1.glb`,
    lon: -46.87223,
    lat: -23.195113,
    rumo: 147.3,
    // O chão do MDT não é plano ali: sem isto ele cobre parte dos trilhos do modelo.
    ajusteAltura: 0.5
  });
  return {
    ...layer,
    tileLayer: "ModeloJundiaiLayer",
    options: { ...layer.options, visible: false }
  };
})();

// Pasta com tudo o que o 3D de Jundiaí tem para ligar no painel. Entra em
// QUALQUER contexto (ver comRecursos3D em service/context-map): no IDESP de
// verdade as camadas vêm do contexto salvo no banco, que não conhece estas.
// A ortofoto vai por último para ser desenhada por baixo das outras camadas.
export const TITULO_PASTA_3D = "3D — Jundiaí";

export const pasta3D = {
  title: TITULO_PASTA_3D,
  open: true,
  folder: "Folder",
  layers: [
    edificacoesJundiai,
    potencialCaBasicoJundiai,
    potencialCaMaximoJundiai,
    taxaOcupacaoJundiai,
    estacaoTremJundiai,
    camadaHidrografia,
    camadaOrtofoto,
    // Abaixo da ortofoto, como pedido em 01/12. Só entram com a URL no ambiente.
    ...(camadaSombreadoMds ? [camadaSombreadoMds] : []),
    ...(camadaSombreadoMdt ? [camadaSombreadoMdt] : [])
  ]
};

export const makeAnnotatinLayer = (service: any) => ({
  visibility: "VisibleIcon",
  tileLayer: "FeatureAnnotations",
  service,
  options: {
    visible: true,
    itemProperties: {
      open: false,
    },
    actions: [],
  },
  folderItem: "FolderItemAnotacoes",
});

export const makeDialogLayer = (service: any) => ({
  visibility: "VisibleIcon",
  tileLayer: "FeatureDialogs",
  service,
  options: {
    visible: true,
    itemProperties: {
      open: false,
    },
    actions: [],
  },
  folderItem: "FolderItemAnotacoes",
});

export const makeGeLayer = (service: any) => ({
  visibility: "VisibleIcon",
  tileLayer: "GeoJsonLayer",
  service,
  options: {
    opacity: Math.random() * 100,
    visible: true,
    itemProperties: {
      open: false,
      // component: 'WfsItemProperties'
    },
    actions: [
      // 'ShareItem',
      // 'DownloadItem',
      // 'LinkItem',
      // 'BookmarkItem',
      // 'InfoItem',
      // 'TrashItem'
    ],
  },
  folderItem: "FolderItem",
});

export const actions = [
  "ShareItem",
  "DownloadItem",
  // 'LinkItem',
  // 'BookmarkItem',
  "InfoItem",
  "TrashItem",
  "StyleEditorItem",
]

export const makeLayerDefault = (service: any) => ({
  service,
  tileLayer: "WMSTileLayer",
  visibility: "VisibleIcon",
  options: {
    opacity: 100,
    visible: true,
    identify: true,
    itemProperties: {
      open: false,
      component: "ItemProperties",
    },
    actions,
  },
  folderItem: "FolderItem",
});

export const httpResponse = {
  bases,
  sideBar,
  // folders: [],
  folders: [
    folderCsw,
    folderGeoserver,
    {
      title: "Drawer GE",
      open: true,
      folder: "Folder",
      layers: [
        {
          visibility: "VisibleIcon",
          tileLayer: "GeoJsonLayer",
          service: {
            type: "drawer-ge-wfs",
            id: "49376cf4-d2d0-4760-ac73-4c738057c78c",
            url: "https://api-idesp-stg.ge21gt.cloud/api/theme",
          },
          options: {
            opacity: Math.random() * 100,
            visible: true,
            itemProperties: {
              open: false,
              component: "WfsItemProperties",
            },
            actions: [
              // 'ShareItem',
              // 'DownloadItem',
              // 'LinkItem',
              // 'BookmarkItem',
              // 'InfoItem',
              // 'TrashItem'
            ],
          },
          folderItem: "FolderItem",
        },
        {
          visibility: "VisibleIcon",
          tileLayer: "GeoJsonLayer",
          service: {
            type: "drawer-ge-wfs",
            id: "c240ee07-4629-4b58-8ead-9f260183c027",
            url: "https://api-idesp-stg.ge21gt.cloud/api/theme",
          },
          options: {
            opacity: Math.random() * 100,
            visible: true,
            itemProperties: {
              open: false,
              component: "WfsItemProperties",
            },
            actions: [
              // 'ShareItem',
              // 'DownloadItem',
              // 'LinkItem',
              // 'BookmarkItem',
              // 'InfoItem',
              // 'TrashItem'
            ],
          },
          folderItem: "FolderItem",
        },
      ],
    },
  ],
};

export type httpResponseType = typeof httpResponse;
export type folderType = typeof folderCsw;
