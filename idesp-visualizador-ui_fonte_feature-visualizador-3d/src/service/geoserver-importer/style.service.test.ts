import { describe, it, expect } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import {
  UPLOAD_GEOSERVER_URL,
  UPLOAD_WORKSPACE,
  makeUploadedLayerService,
} from "./index.service";
import {
  describeStyleError,
  isUploadWorkspaceLayer,
  toSld10,
} from "./style.service";

describe("toSld10", () => {
  it("converte o SE 1.1 exportado pelo QGIS para SLD 1.0", () => {
    const sld = toSld10(
      `<StyledLayerDescriptor version="1.1.0" xmlns:se="http://www.opengis.net/se" xsi:schemaLocation="http://www.opengis.net/sld http://schemas.opengis.net/sld/1.1.0/StyledLayerDescriptor.xsd">
        <se:Stroke>
          <se:SvgParameter name="stroke">#232323</se:SvgParameter>
        </se:Stroke>
      </StyledLayerDescriptor>`,
    );
    expect(sld).toContain('version="1.0.0"');
    expect(sld).toContain("sld/1.0.0/StyledLayerDescriptor.xsd");
    expect(sld).toContain('<CssParameter name="stroke">#232323</CssParameter>');
    expect(sld).not.toContain("se:");
    expect(sld).not.toContain("SvgParameter");
  });

  it("mantém o SLD 1.0", () => {
    const sld = '<StyledLayerDescriptor version="1.0.0"><Name>x</Name></StyledLayerDescriptor>';
    expect(toSld10(sld)).toBe(sld);
  });
});

describe("isUploadWorkspaceLayer", () => {
  it("aceita a camada publicada pelo Upload Vetor", () => {
    expect(isUploadWorkspaceLayer(makeUploadedLayerService("lotes"))).toBe(true);
  });

  it("recusa camada de outra workspace", () => {
    expect(
      isUploadWorkspaceLayer({
        url: `${UPLOAD_GEOSERVER_URL}/idesp/wms`,
        layerName: "idesp:lotes",
      }),
    ).toBe(false);
  });

  it("recusa a workspace de upload em outro GeoServer", () => {
    expect(
      isUploadWorkspaceLayer({
        url: "https://outro.servidor/geoserver/visualizador/wms",
        layerName: `${UPLOAD_WORKSPACE}:lotes`,
      }),
    ).toBe(false);
    expect(isUploadWorkspaceLayer(undefined)).toBe(false);
  });
});

describe("describeStyleError", () => {
  const httpError = (status: number, data?: unknown) =>
    new AxiosError("Request failed", "ERR", undefined, undefined, {
      status,
      statusText: "",
      data,
      headers: {},
      config: { headers: new AxiosHeaders() },
    });

  it("explica nome de estilo repetido", () => {
    expect(
      describeStyleError(httpError(403, "Style meu_estilo already exists."), "meu_estilo"),
    ).toBe(
      `Já existe um estilo "meu_estilo" na workspace "${UPLOAD_WORKSPACE}". Escolha outro nome.`,
    );
  });

  it("explica falta de permissão", () => {
    expect(describeStyleError(httpError(403), "meu_estilo")).toContain(UPLOAD_WORKSPACE);
  });
});
