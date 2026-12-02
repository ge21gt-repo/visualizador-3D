import { get, set } from "react-hook-form";
import { StylingService } from "../components/layer-painel/components/tabs/styling/service/service";
import { ContextMapService } from "../service/context-map";

export const bodyGetRecordsCSW = (
  startPosition = 1,
  pageSize = 50,
  filter = "",
  subject: string[] = [],
) => `
<csw:GetRecords xmlns:csw="http://www.opengis.net/cat/csw/2.0.2" xmlns:ogc="http://www.opengis.net/ogc" xmlns:gml="http://www.opengis.net/gml" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dct="http://purl.org/dc/terms/" xmlns:gmd="http://www.isotc211.org/2005/gmd" xmlns:gco="http://www.isotc211.org/2005/gco" xmlns:gmi="http://www.isotc211.org/2005/gmi" xmlns:ows="http://www.opengis.net/ows" service="CSW" version="2.0.2" resultType="results"
startPosition="${startPosition}" maxRecords="${pageSize}">

<csw:Query typeNames="csw:Record">
<csw:ElementSetName>full</csw:ElementSetName>
<csw:Constraint version="1.1.0">
    <ogc:Filter>
        ${subject.length === 0 ? "" : "<ogc:And>"}        
            <ogc:PropertyIsLike wildCard="*" singleChar="." escapeChar="!">
                <ogc:PropertyName>dc:title</ogc:PropertyName>
                <ogc:Literal>*${filter}*</ogc:Literal>
            </ogc:PropertyIsLike>
            ${subject.length > 1 ? "<ogc:Or>" : ""}            
            ${subject
    .map(
      (s) =>
        `<ogc:PropertyIsEqualTo matchCase="true" >
                    <ogc:PropertyName>subject</ogc:PropertyName>                
                    <ogc:Literal>${s}</ogc:Literal>
                </ogc:PropertyIsEqualTo>`,
    )
    .join("")} 
            ${subject.length > 1 ? "</ogc:Or>" : ""}
        ${subject.length === 0 ? "" : "</ogc:And>"}
    </ogc:Filter>
</csw:Constraint>
</csw:Query>
</csw:GetRecords>`;

export const bodyGetFeatureWFS = (
  inscricao: string | number,
) => `<wfs:GetFeature service="WFS" version="1.1.0" xmlns:gml="http://www.opengis.net/gml" xmlns:wfs="http://www.opengis.net/wfs" xmlns:ogc="http://www.opengis.net/ogc" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.1.0/wfs.xsd">
<wfs:Query typeName="appdev:view_app_av_consulta_inscricao" srsName="EPSG:4326">
    <ogc:Filter>
        <ogc:And>
            <ogc:PropertyIsEqualTo>
                <ogc:PropertyName>codlotefisc</ogc:PropertyName>
                <ogc:Literal>${inscricao}</ogc:Literal>
            </ogc:PropertyIsEqualTo>
        </ogc:And>
    </ogc:Filter>
</wfs:Query>
</wfs:GetFeature>`;

const defaultStyle = (name: string, title: string, layerName: string) => `<?xml version="1.0" encoding="UTF-8"?><sld:StyledLayerDescriptor xmlns="http://www.opengis.net/sld" xmlns:sld="http://www.opengis.net/sld" xmlns:gml="http://www.opengis.net/gml" xmlns:ogc="http://www.opengis.net/ogc" version="1.0.0">
  <sld:NamedLayer>
    <sld:Name>${layerName}</sld:Name>
    <sld:UserStyle>
      <sld:Name>${name}</sld:Name>
      <sld:Title>${title}</sld:Title>
      <sld:FeatureTypeStyle>
        <sld:Name>name</sld:Name>
        <sld:Rule>
          <sld:Name>Rule Name</sld:Name>
          <sld:Title>Rule Title</sld:Title>
          <sld:Abstract>Rule Abstract</sld:Abstract>
          <sld:LineSymbolizer>
            <sld:Stroke>
              <sld:CssParameter name="stroke">#0000FF</sld:CssParameter>
            </sld:Stroke>
          </sld:LineSymbolizer>
          <sld:PointSymbolizer>
            <sld:Graphic>
              <sld:Mark>
                <sld:Fill>
                  <sld:CssParameter name="fill">#FF0000</sld:CssParameter>
                </sld:Fill>
              </sld:Mark>
            </sld:Graphic>
          </sld:PointSymbolizer>
        </sld:Rule>
      </sld:FeatureTypeStyle>
    </sld:UserStyle>
  </sld:NamedLayer>
</sld:StyledLayerDescriptor>
`

function setDefaultStyle(sldObj, newStyle, layer, prefix) {
  set(sldObj, `${prefix}StyledLayerDescriptor.${prefix}NamedLayer.${prefix}Name`, layer.Name);
  set(sldObj, `${prefix}StyledLayerDescriptor.${prefix}NamedLayer.${prefix}UserStyle.${prefix}Name`, newStyle.name);
  set(sldObj, `${prefix}StyledLayerDescriptor.${prefix}NamedLayer.${prefix}UserStyle.${prefix}Title`, newStyle.title);
}

export function defaultCreateStyle(newStyle, layer) {
  if (newStyle.sld) {
    const sldObj = ContextMapService.parseXml(newStyle.sld);
    sldObj["?xml"]["$version"] = "1.0";
    if (get(sldObj, "StyledLayerDescriptor") !== undefined) {
      setDefaultStyle(sldObj, newStyle, layer, "");
    } else {
      setDefaultStyle(sldObj, newStyle, layer, "sld:");
    }
    return StylingService.toSld(sldObj);
  }

  return defaultStyle(newStyle.name, newStyle.title, layer.name);
};