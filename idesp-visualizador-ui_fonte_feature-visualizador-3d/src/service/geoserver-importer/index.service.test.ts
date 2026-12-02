import { describe, it, expect } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import {
  UPLOAD_GEOSERVER_URL,
  UPLOAD_WORKSPACE,
  describeHttpError,
  describeTaskProblem,
  layerForTask,
  makeUploadedLayerService,
  uploadFileName,
} from "./index.service";

describe("uploadFileName", () => {
  it("envia KMZ como .zip para o Importer descompactar", () => {
    expect(uploadFileName("Lotes.KMZ")).toBe("Lotes.zip");
    expect(uploadFileName("areas.kmz")).toBe("areas.zip");
  });

  it("mantém KML e zip como vieram", () => {
    expect(uploadFileName("areas.kml")).toBe("areas.kml");
    expect(uploadFileName("shape.zip")).toBe("shape.zip");
  });
});

describe("describeTaskProblem", () => {
  it("traduz o estado e anexa o detalhe do GeoServer", () => {
    expect(
      describeTaskProblem(
        {
          id: 0,
          state: "ERROR",
          errorMessage: "duplicate key value",
          layer: { originalName: "lotes" },
        },
        "duplicate key value",
      ),
    ).toBe(
      "lotes: O GeoServer não conseguiu importar o arquivo. Detalhe: duplicate key value",
    );
  });

  it("explica shapefile sem .prj", () => {
    expect(describeTaskProblem({ id: 1, state: "NO_CRS" })).toContain(".prj");
  });
});

describe("layerForTask", () => {
  it("usa nome e título digitados quando há uma camada só", () => {
    expect(
      layerForTask({ name: "lotes", title: "" }, { id: 0, state: "READY" }, 1),
    ).toEqual({ name: "lotes", title: "lotes" });
  });

  it("diferencia as camadas de um zip com vários shapefiles", () => {
    expect(
      layerForTask(
        { name: "base", title: "Base" },
        { id: 1, state: "READY", layer: { originalName: "Rios Principais" } },
        2,
      ),
    ).toEqual({ name: "base_rios_principais", title: "Base - Rios Principais" });
  });
});

describe("makeUploadedLayerService", () => {
  it("aponta para o serviço da camada na workspace de upload", () => {
    expect(makeUploadedLayerService("lotes")).toEqual({
      type: "ows",
      url: `${UPLOAD_GEOSERVER_URL}/${UPLOAD_WORKSPACE}/lotes/ows?service=WMS&request=GetCapabilities&version=1.3.0`,
      layerName: `${UPLOAD_WORKSPACE}:lotes`,
    });
  });
});

describe("describeHttpError", () => {
  const httpError = (status: number, data?: unknown) =>
    new AxiosError("Request failed", "ERR", undefined, undefined, {
      status,
      statusText: "",
      data,
      headers: {},
      config: { headers: new AxiosHeaders() },
    });

  it("diferencia sessão expirada de recusa do GeoServer", () => {
    expect(describeHttpError(httpError(401))).toContain("sessão expirou");
    expect(describeHttpError(httpError(403))).toContain(UPLOAD_WORKSPACE);
  });

  it("usa a mensagem devolvida pelo servidor", () => {
    expect(describeHttpError(httpError(500, "Workspace not found"))).toBe(
      "Workspace not found",
    );
  });
});
