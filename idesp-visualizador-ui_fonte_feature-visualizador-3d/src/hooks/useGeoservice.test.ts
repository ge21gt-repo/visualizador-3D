import { describe, it, expect } from "vitest";
import { buildWfsEndpoint, buildWorkspaceWfsEndpoint } from "./useGeoservice";

const GEOSERVER = "https://homologa.idesp.sp.gov.br/geoserver";

describe("buildWfsEndpoint (endereço primário)", () => {
  it("troca o último segmento OGC por wfs, preservando o caminho", () => {
    expect(buildWfsEndpoint(`${GEOSERVER}/idesp/wms`)).toBe(
      `${GEOSERVER}/idesp/wfs`,
    );
    expect(buildWfsEndpoint(`${GEOSERVER}/idesp/ows`)).toBe(
      `${GEOSERVER}/idesp/wfs`,
    );
    expect(buildWfsEndpoint(`${GEOSERVER}/wms`)).toBe(`${GEOSERVER}/wfs`);
  });

  it("descarta a query string", () => {
    expect(
      buildWfsEndpoint(`${GEOSERVER}/idesp/wms?service=WMS&request=GetMap`),
    ).toBe(`${GEOSERVER}/idesp/wfs`);
  });

  it("acrescenta /wfs quando o caminho não termina num endpoint OGC", () => {
    expect(buildWfsEndpoint("https://exemplo.org/servicos")).toBe(
      "https://exemplo.org/servicos/wfs",
    );
  });

  it("devolve null sem getMap ou com URL inválida", () => {
    expect(buildWfsEndpoint(undefined)).toBeNull();
    expect(buildWfsEndpoint("nao-e-url")).toBeNull();
  });
});

describe("buildWorkspaceWfsEndpoint (segunda tentativa)", () => {
  it("escopa no workspace do layerName quando o getMap é global", () => {
    // Único caso que justifica a segunda tentativa: /geoserver/wfs responde
    // "Service WFS is disabled" e o WFS do workspace segue publicado.
    expect(
      buildWorkspaceWfsEndpoint(`${GEOSERVER}/ows`, "idesp:limite_municipal"),
    ).toBe(`${GEOSERVER}/idesp/wfs`);
  });

  it("devolve null quando coincidiria com o endereço primário", () => {
    // /geoserver/idesp/wms já vira /geoserver/idesp/wfs no primário: repetir a
    // mesma sondagem não acrescenta nada.
    expect(
      buildWorkspaceWfsEndpoint(
        `${GEOSERVER}/idesp/wms`,
        "idesp:limite_municipal",
      ),
    ).toBeNull();
  });

  it("devolve null sem workspace no layerName", () => {
    expect(
      buildWorkspaceWfsEndpoint(`${GEOSERVER}/wms`, "limite_municipal"),
    ).toBeNull();
    expect(buildWorkspaceWfsEndpoint(`${GEOSERVER}/wms`, undefined)).toBeNull();
  });

  it("não aplica a convenção de workspace fora do GeoServer", () => {
    expect(
      buildWorkspaceWfsEndpoint(
        "https://geosampa.prefeitura.sp.gov.br/ows",
        "ws:camada",
      ),
    ).toBeNull();
  });
});
