import { create } from "zustand";
import { CapabilitiesServices, ILayer } from "../contracts";

export type Catalog = {
  id: number;
  title: string;
  url: string;
  href?: string;
  username?: string,
  password?: string,
  type: string;
  active?: boolean;
  zoomControl?: boolean;
};

export type TCatalogProvider = {
  auth: string;
  url: string;
  service: CapabilitiesServices;
  title: string;
  catalog: Catalog[];
  pageItens: number;
  httpRequests: {
    [key: string]: {
      title: string;
      layers: ILayer[];
    };
  };
  actions: {
    setAuth: (auth: string) => void;
    setUrl: (url: string) => void;
    setService: (service: CapabilitiesServices) => void;
    setTitle: (title: string) => void;
    setPageItens: (pageItens: number) => void;
    getCapabilities: (callback?: () => void) => void;
    setRequest: (httpRequests: any) => void;
    setCatalog: (
      catalog: {
        id: number;
        title: string;
        url: string;
        active?: boolean;
        type: string;
        href: string;
      }[],
    ) => void;
  };
};

const role = sessionStorage.getItem("token");

const useCatalogStore = create<TCatalogProvider>((set) => ({
  auth: "",
  url: "",
  service: "WMS" as CapabilitiesServices,
  title: "",
  catalog: [
    {
      id: 1,
      title: "IDESP",
      type: "csw",
      url: `${import.meta.env.VITE_IDESP_URL}geonetwork/idesp/por/csw`,
      active: true,
    },
    ...(role
      ? [
          {
            id: 2,
            title: "SIMM",
            type: "drawer-ge-wfs",
            url: `${import.meta.env.VITE_IDESP_URL}simm-api/api/theme`,
          },
          {
            id: 3,
            title: "Geoserver",
            type: "ows",
            url: `${import.meta.env.VITE_IDESP_URL}geoserver/ows?service=WMS&version=1.3.0&request=GetCapabilities`,
          },
        ]
      : []),
    {
      id: 4,
      title: "REDE ZEE",
      type: "csw",
      url: "https://redezee.datageo.ambiente.sp.gov.br/geonetworkzee/srv/por/csw",
    },
    {
      id: 5,
      title: "GeoSampa",
      type: "ows",
      url: "http://wms.geosampa.prefeitura.sp.gov.br/geoserver/geoportal/ows?service=WMS&version=1.3.0&request=GetCapabilities",
      zoomControl: true,
    },
    {
      id: 6,
      title: "UFABC",
      type: "ows",
      url: "https://geoservicos.inde.gov.br/geoserver/UFABC/ows?service=wms&version=1.3.0&request=GetCapabilities",
    },
    {
      id: 7,
      title: "Santos",
      type: "ows",
      url: "https://egov1.santos.sp.gov.br/geoserver/ows?service=wms&version=1.3.0&request=GetCapabilities",
    },
  ],
  httpRequests: {},
  pageItens: 3,
  actions: {
    getCapabilities: async (callback) => {
      if (callback) {
        callback();
      }
    },
    setAuth: (auth) => set({ auth }),
    setUrl: (url) => set({ url }),
    setService: (service: CapabilitiesServices) => set({ service }),
    setTitle: (title) => set({ title }),
    setPageItens: (pageItens) => set({ pageItens }),
    setRequest: (httpRequests: any) => set({ httpRequests }),
    setCatalog: (catalog: Catalog[]) => set({ catalog }),
  },
}));

export const useAuth = () => useCatalogStore((state) => state.auth);
export const useUrl = () => useCatalogStore((state) => state.url);
export const useService = () => useCatalogStore((state) => state.service);
export const useTitle = () => useCatalogStore((state) => state.title);
export const usePageItens = () => useCatalogStore((state) => state.pageItens);
export const useHttpRequests = () =>
  useCatalogStore((state) => state.httpRequests);
export const useCatalogS = () => useCatalogStore((state) => state.catalog);
export const useCatalogActions = () =>
  useCatalogStore((state) => state.actions);
