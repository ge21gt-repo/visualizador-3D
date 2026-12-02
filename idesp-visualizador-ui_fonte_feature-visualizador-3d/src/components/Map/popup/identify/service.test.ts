import { describe, it, expect } from "vitest";
import { pickTiebreakerField } from "./service";

// Esquema real de idesp:dradt_mvw_lml_municipio_a_2021 (view sem chave primária).
const MUNICIPIOS = [
  { name: "geometriaaproximada", type: "xsd:boolean" },
  { name: "nome", type: "xsd:string" },
  { name: "geom", type: "gml:MultiPolygon" },
  { name: "ano", type: "xsd:int" },
  { name: "idacervo", type: "xsd:int" },
];

describe("pickTiebreakerField", () => {
  it("ignora booleano e geometria e prefere o identificador numérico", () => {
    expect(pickTiebreakerField(MUNICIPIOS)).toBe("idacervo");
  });

  it("prefere nomes clássicos de chave", () => {
    expect(
      pickTiebreakerField([
        { name: "ano", type: "xsd:int" },
        { name: "gid", type: "xsd:long" },
      ]),
    ).toBe("gid");
  });

  it("cai no primeiro número e depois no primeiro texto", () => {
    expect(
      pickTiebreakerField([
        { name: "nome", type: "xsd:string" },
        { name: "area", type: "xsd:double" },
      ]),
    ).toBe("area");
    expect(pickTiebreakerField([{ name: "nome", type: "xsd:string" }])).toBe("nome");
  });

  it("devolve null quando não há coluna escalar utilizável", () => {
    expect(
      pickTiebreakerField([
        { name: "geom", type: "gml:MultiPolygon" },
        { name: "flag", type: "xsd:boolean" },
      ]),
    ).toBeNull();
    expect(pickTiebreakerField(undefined)).toBeNull();
  });
});
