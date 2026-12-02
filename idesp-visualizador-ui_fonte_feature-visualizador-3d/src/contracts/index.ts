import { LatLng } from "leaflet";
import { UseFormReturn } from "react-hook-form";

export interface IMap {
  handable: any;
  identified?: any;
  activeButton?: boolean;
  activeTable?: boolean;
  currentGeoJson?: any;
  base: Array<IBaseMap>;
  groups: Array<IGroupLayer>;
  bbox: L.LatLngBounds;
  latlng?: LatLng;
}

export interface IBaseMap {
  id: number;
  title: string;
  url: string;
  typeName?: string;
  options?: object;
  image: string;
  active?: boolean;
}

export interface IGroupLayer {
  groupId: string;
  title: string;
  layers: Array<ILayer>;
  visibility: boolean;
  draggable?: boolean;
}

export interface ILayer {
  typeName: string;
  label?: string;
  url: string;
  title: string;
  abstract: string;
  auth?: string;
  bbox: [TTuple, TTuple];
  options?: {
    TILED?: boolean;
    filter?: Array<ILayerFilter>;
  };
  style?: {
    opacity?: number;
    styleName?: string;
  };
  visibility?: boolean;
  isGroup?: boolean;
  CQL_FILTER?: ICQL_Obj;
}

export interface ICQL_Obj {
  operator: string;
  property: string;
  value: string | number;
}

export interface ILayerFilter {
  attribute: string;
  operator: string;
  values: string;
}

export interface IReport {
  open?: boolean;
  data?: any;
  setReportContext?: (reportContext: IReport) => void;
}

export interface ITableContext {
  tableContext?: {
    [key: string]: any;
  };
  setTableContext: (tableContext: any) => void;
}

export interface IAppContext {
  map: L.Map | null;
  // Formulário (react-hook-form) do visualizador, registrado enquanto o mapa
  // está montado; permite à aplicação hospedeira ler o estado de trabalho do
  // contexto (camadas, extent etc.) fora do provider.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  viewerForm: UseFormReturn<any> | null;
  mapContext: IMap;
  polylineActive?: boolean;
  drawActive?: boolean;
  // true enquanto o L.Draw do fluxo "Criar geometria" (camada SIMM) está
  // habilitado; espelha exatamente o enable/disable do drawControl.
  geomDrawActive?: boolean;
  actions: {
    setMap: (map: L.Map | null) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setViewerForm: (viewerForm: UseFormReturn<any> | null) => void;
    setMapContext: (mapContext: IMap) => void;
    setBaseMap: (baseMap: IBaseMap[]) => void;
    setLayers: (layers: Array<ILayer>) => void;
    setPolylineActive: (polylineActive: boolean) => void;
    setDrawActive: (drawActive: boolean) => void;
    setGeomDrawActive: (geomDrawActive: boolean) => void;
    updateGroups: (payload: any) => void;
  };
}

export type TTuple = [number, number];

export type CapabilitiesServices = "WMS" | "WFS" | "CSW";
