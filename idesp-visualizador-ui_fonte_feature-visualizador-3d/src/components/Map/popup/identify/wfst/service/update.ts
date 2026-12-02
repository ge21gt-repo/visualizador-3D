import { Position } from "geojson";

interface IUpdateFeature { propertyName: string, value: string, typeName: string, featureId: string }

type AcceptedGeomType = GeoJSON.Feature<GeoJSON.MultiLineString | GeoJSON.MultiPoint | GeoJSON.MultiPolygon>;
type AcceptedGeomType2 = GeoJSON.Feature<GeoJSON.LineString | GeoJSON.Point | GeoJSON.Polygon>;

interface IUpdateGeometry { propertyName: string, geojson: AcceptedGeomType, typeName: string, featureId: string }

function getCoordinatesToGml(coords: Position | Position[] | Position[][] | Position[][][]): string {
  const nextIsArray = coords[0] && Array.isArray(coords[0]);

  if (Array.isArray(coords) && nextIsArray)
    return coords.map((coord: any) => getCoordinatesToGml(coord)).join(" ");

  return coords.join(",");

}

function createGML(geojson: AcceptedGeomType | AcceptedGeomType2) {
  const coordinates = getCoordinatesToGml(geojson.geometry.coordinates)

  if (["LineString", "Point"].includes(geojson.geometry.type.replace("Multi", "")))
    return `<gml:${geojson.geometry.type} srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
              <gml:coordinates>${coordinates}</gml:coordinates>
      </gml:${geojson.geometry.type}>`;

  return `<gml:${geojson.geometry.type} srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
        <gml:outerBoundaryIs>
          <gml:LinearRing>
            <gml:coordinates>${coordinates}</gml:coordinates>
          </gml:LinearRing>
        </gml:outerBoundaryIs>
    </gml:${geojson.geometry.type}>`;
}

function createInsertGML(geojson: AcceptedGeomType | AcceptedGeomType2) {
  const coordinates = getCoordinatesToGml(geojson.geometry.coordinates)
  if (["LineString", "Point"].includes(geojson.geometry.type.replace("Multi", ""))) {
    if (geojson.geometry.type.includes("Multi")) {
      const type = geojson.geometry.type.replace("Multi", "");
      const camelCase = type.charAt(0).toLowerCase() + type.slice(1);

      return `<gml:${geojson.geometry.type}
srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
                <gml:${camelCase}Member>
                  <gml:${type} srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
                    <gml:coordinates>${coordinates}</gml:coordinates>
                  </gml:${type}>
                </gml:${camelCase}Member>
              </gml:${geojson.geometry.type}>`
    }


    return `<gml:${geojson.geometry.type} srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
              <gml:coordinates>${coordinates}</gml:coordinates>
      </gml:${geojson.geometry.type}>`;
  }

  if (geojson.geometry.type.includes("Multi")) {
    const type = geojson.geometry.type.replace("Multi", "");

    return `<gml:${geojson.geometry.type} srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
      <gml:${type}>
        <gml:outerBoundaryIs>
          <gml:LinearRing>
            <gml:coordinates>${coordinates}</gml:coordinates>
          </gml:LinearRing>
        </gml:outerBoundaryIs>
      </gml:${type}>
    </gml:${geojson.geometry.type}>`;
  }

  return `<gml:${geojson.geometry.type} srsName="http://www.opengis.net/gml/srs/epsg.xml#4326">
        <gml:outerBoundaryIs>
          <gml:LinearRing>
            <gml:coordinates>${coordinates}</gml:coordinates>
          </gml:LinearRing>
        </gml:outerBoundaryIs>
    </gml:${geojson.geometry.type}>`;
}

export function updatePropertieXML({ propertyName, value, typeName, featureId }: IUpdateFeature) {

  if (!propertyName || !typeName || !featureId)
    throw new Error("Missing required parameters: propertyName, typeName, featureId");

  return `<wfs:Transaction service="WFS" version="1.1.0"
  xmlns:wfs="http://www.opengis.net/wfs"
  xmlns:feature="http://www.example.com/feature"
  xmlns:ogc="http://www.opengis.net/ogc">
  <wfs:Update typeName="${typeName}">
    <wfs:Property>
      <wfs:Name>${propertyName}</wfs:Name>
      <wfs:Value>${value}</wfs:Value>
    </wfs:Property>
    <ogc:Filter>
      <ogc:FeatureId fid="${featureId}" />
    </ogc:Filter>
  </wfs:Update>
</wfs:Transaction>
`
}

export function transactionXml({ workspace, xmlns, action }: { workspace: string, xmlns: string, action: string }) {
  const xmlnsUrl = (workspace && xmlns) ? `xmlns:${workspace}="${xmlns}"` : ""

  if (!action) throw new Error("Missing required parameters: action");

  return `<wfs:Transaction service="WFS" version="1.0.0"
  ${xmlnsUrl}
  xmlns:ogc="http://www.opengis.net/ogc"
  xmlns:wfs="http://www.opengis.net/wfs"
  xmlns:gml="http://www.opengis.net/gml"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.0.0/WFS-transaction.xsd">
  ${action}
</wfs:Transaction>`
}

export function updateXml({ typeName, property }: { typeName: string, property: string }) {
  if (!typeName || !property) return "";
  return `<wfs:Update typeName="${typeName}">
      ${property}
    </wfs:Update>`
}

export function propertyXml({ name, value }: { name: string, value: unknown }) {
  if (!name || !value) return "";

  return `<wfs:Property>
      <wfs:Name>${name}</wfs:Name>
      <wfs:Value>${value}</wfs:Value>
    </wfs:Property>`
}

export function filterByFeatureId(featureId: string) {
  if (!featureId) return "";
  return `<ogc:Filter>
      <ogc:FeatureId fid="${featureId}"/>
    </ogc:Filter>`
}

export function updateGeomentryXML({ propertyName, geojson, typeName, featureId }: IUpdateGeometry) {

  if (!propertyName || !typeName || !featureId)
    throw new Error("Missing required parameters: propertyName, typeName, featureId");

  return `
    ${propertyXml({ name: propertyName, value: createGML(geojson) })}
    ${filterByFeatureId(featureId)}
  `
}

interface IInsertGeometry { geojson: AcceptedGeomType | AcceptedGeomType2, typeName: string, properties: Record<string, any>, geomPropertyName: string, workspace: string, xmlns: string }

export function insertFeature({ properties, geojson, geomPropertyName, typeName, workspace, xmlns }: IInsertGeometry) {
  const xmlnsUrl = (workspace && xmlns) ? `xmlns:${workspace}="${xmlns}"` : ""

  if (!xmlnsUrl) throw new Error("Missing required parameters: workspace, xmlns");

  return `<wfs:Transaction service="WFS" version="1.0.0"
  xmlns:wfs="http://www.opengis.net/wfs"
  xmlns:gml="http://www.opengis.net/gml"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  ${xmlnsUrl}
  xsi:schemaLocation="http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.0.0/WFS-transaction.xsd http://www.openplans.org/topp http://localhost:8080/geoserver/wfs/DescribeFeatureType?typename=${typeName}">
    <wfs:Insert>
        <${workspace}:${typeName}>
            <${workspace}:${geomPropertyName}>
                ${createInsertGML(geojson)}
            </${workspace}:${geomPropertyName}>
            ${Object.entries(properties).filter(([k, v]) => k && v).map(([key, value]) => `<${workspace}:${key}>${value}</${workspace}:${key}>`).join("")
    }
</${workspace}:${typeName}>
  </wfs:Insert>
  </wfs:Transaction>`
}

export function deleteFeature({ featureId, typeName }: { featureId: string, typeName: string }) {
  return `<wfs:Transaction service="WFS" version="1.0.0"
  xmlns:cdf="http://www.opengis.net/cite/data"
  xmlns:ogc="http://www.opengis.net/ogc"
  xmlns:wfs="http://www.opengis.net/wfs"
  xmlns:topp="http://www.openplans.org/topp">
  <wfs:Delete typeName="${typeName}">
    <ogc:Filter>
      <ogc:FeatureId fid="${featureId}"/>
    </ogc:Filter>
  </wfs:Delete>
</wfs:Transaction>`
}
