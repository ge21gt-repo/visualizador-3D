/* eslint-disable @typescript-eslint/no-explicit-any */

export interface LegendAttributeValueAttribute {
  name: string
  type: string
  clientParams: ClientParams
}

export interface ClientParams {
  zoomToFeatures?: ZoomToFeatures
  dpi: Dpi
  bbox?: Bbox
  center?: Center
  width?: Width
  longitudeFirst?: LongitudeFirst
  layers?: Layers
  projection?: Projection
  useNearestScale?: UseNearestScale
  dpiSensitiveStyle?: DpiSensitiveStyle
  pdfA?: PdfA
  scale?: Scale
  useAdjustBounds?: UseAdjustBounds
  height?: Height
  areaOfInterest?: AreaOfInterest
  rotation?: Rotation
  classes?: Classes
  icons?: Icons
  name?: Name
}

export interface DefaultType<T = any> {
    type: string
    default: T
}
export interface DefaultArray {
    type: string
    isArray: boolean
}

export interface ZoomToFeatures {
  type: string
  embeddedType: EmbeddedType
}

export interface EmbeddedType {
  minScale: MinScale
  zoomType: ZoomType
  layer: Layer
  minMargin: MinMargin
}

export type MinScale = DefaultType;

export interface ZoomType {
  type: string
  embeddedType: EmbeddedType
  default: string
}

export type Layer = DefaultType;
export type MinMargin = DefaultType;
export type Dpi = DefaultType;
export type Bbox = DefaultArray;
export type Center = DefaultArray;
export type Width = DefaultType;
export type Height = DefaultType;
export type LongitudeFirst = DefaultType;
export type Layers = DefaultType<any[]>;
export type Projection = DefaultType;
export type UseNearestScale = DefaultType;
export type DpiSensitiveStyle = DefaultType;
export type PdfA = DefaultType;
export type Scale = DefaultType;
export type UseAdjustBounds = DefaultType;

export interface AreaOfInterest {
  type: string
  embeddedType: EmbeddedType3
  default: any
}

export interface EmbeddedType3 {
  area: Area
  display: Display
  style: Style
  renderAsSvg: RenderAsSvg
}

export interface Area {
  type: string
}

export interface Display {
  type: string
  embeddedType: EmbeddedType
  default: string
}

export type Style = DefaultType;
export type RenderAsSvg = DefaultType;
export type Rotation = DefaultType;

export interface Classes {
  type: string
  embeddedType: EmbeddedType
  default: any
  isArray: boolean
}

export interface Icons {
  type: string
  default: any
  isArray: boolean
}

export type Name = DefaultType;

export interface ClientInfo {
  dpiSuggestions: number[]
  maxDPI: number
  width: number
  height: number
}
