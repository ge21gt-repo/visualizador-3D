/* eslint-disable @typescript-eslint/no-explicit-any */
// Filtros client-side aplicados em camadas com features já carregadas
// (drawer-ge-wfs / SIMM). Compartilhado entre o data-grid (DataGridDirectContent)
// e a renderização do mapa (GeoJsonLayer), de modo que ao ativar o
// "Sincronizar Mapa" os mesmos filtros aplicados na tabela passem a
// filtrar as feições desenhadas no mapa.

export type ClientFilter = {
  comparison: string;
  value?: string;
  between?: string;
};

export type ClientFiltersByField = Record<string, ClientFilter>;

export const CLIENT_OPERATOR_LABELS: Record<string, string> = {
  "=": "Igual a",
  "<>": "Diferente de",
  "><": "Entre",
  "<": "Menor que",
  "<=": "Menor ou igual a",
  ">": "Maior que",
  ">=": "Maior ou igual a",
  like: "Contém",
  ilike: "Não contém",
  isNull: "É nulo",
};

export const CLIENT_OPERATORS = Object.keys(CLIENT_OPERATOR_LABELS);

export function isBlankCell(value: unknown): boolean {
  return value === null || value === undefined || value === "";
}

export function evaluateClientFilter(
  value: unknown,
  filter: ClientFilter,
): boolean {
  if (!filter?.comparison) return true;

  if (filter.comparison === "isNull") return isBlankCell(value);

  const text = isBlankCell(value) ? "" : String(value);
  const ref = filter.value ?? "";

  if (filter.comparison === "like")
    return text.toLowerCase().includes(ref.toLowerCase());
  if (filter.comparison === "ilike")
    return !text.toLowerCase().includes(ref.toLowerCase());

  if (filter.comparison === "><") {
    const v = parseFloat(text);
    const a = parseFloat(ref);
    const b = parseFloat(filter.between ?? "");
    if (isNaN(v) || isNaN(a) || isNaN(b)) return true;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    return v >= lo && v <= hi;
  }

  const vNum = parseFloat(text);
  const fNum = parseFloat(ref);
  const numeric = !isNaN(vNum) && !isNaN(fNum);

  switch (filter.comparison) {
    case "=":
      return numeric ? vNum === fNum : text === ref;
    case "<>":
      return numeric ? vNum !== fNum : text !== ref;
    case "<":
      return numeric && vNum < fNum;
    case "<=":
      return numeric && vNum <= fNum;
    case ">":
      return numeric && vNum > fNum;
    case ">=":
      return numeric && vNum >= fNum;
  }
  return true;
}

// Aplica os filtros ativos sobre as features (com `properties`).
// Filtros sem `comparison` são ignorados. Sem filtros, retorna a coleção original.
export function applyClientFilters<F extends { properties?: any }>(
  features: F[],
  filtersByField: ClientFiltersByField | undefined,
): F[] {
  if (!features?.length) return features ?? [];
  if (!filtersByField) return features;

  const active = Object.entries(filtersByField).filter(
    ([, f]) => f && f.comparison,
  );
  if (active.length === 0) return features;

  return features.filter((feature) => {
    const props = (feature?.properties ?? {}) as Record<string, unknown>;
    return active.every(([field, filter]) =>
      evaluateClientFilter(props[field], filter),
    );
  });
}
