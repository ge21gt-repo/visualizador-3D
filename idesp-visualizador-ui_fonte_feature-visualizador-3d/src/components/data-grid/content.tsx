/* eslint-disable @typescript-eslint/no-explicit-any */
import debounce from "debounce";
import { useLayer } from "../layer-painel/components/folder/hook";
import { getLayerName } from "../layer-painel/components/folder/item-properties";
import {
  GetDescribeFeature,
  GetFeature,
  GetFeatureInfoAll,
  getWmsBBox,
} from "../Map/popup/identify/service";
import { useGetCapabilities } from "../../hooks/useGeoservice";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { usePainelDataGrid } from "./hook/usePainelDataGrid";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { IoPinOutline } from "react-icons/io5";
import { Pagination, Tooltip } from "antd";
import { useFormContext } from "react-hook-form";
import { bbox } from "@turf/turf";
import { operators } from "../../utils/Filter/fromObject";
import {
  applyClientFilters,
  CLIENT_OPERATOR_LABELS,
  CLIENT_OPERATORS,
  ClientFilter,
  ClientFiltersByField,
  isBlankCell,
} from "./helpers/client-filter";
import { useQuery, useQueries } from "@tanstack/react-query";
import { httpClient } from "../../service/api";

const NON_DATA_FIELD_TYPES = new Set([
  "TitleField", "SubTitleField", "ParagraphField", "SeparatorField", "SpacerField",
]);

// null = coluna oculta; string = rótulo traduzido (chaves em lowercase para lookup insensível a caixa)
const COLUMN_TRANSLATIONS: Record<string, string | null> = {
  area: "area",
  length: "perimetro_comprimento",
  municipality: null,
  county: "municipio",
  createdby: null,
  countycode: "codIBGE",
  createdbyname: "usuario",
  district: "Distrito São Paulo",
  subregion: "Subregião",
  region: "Região Metropolitana",
  creation: "data_criacao",
  last_modification: "ultima_modificacao",
  lastmodification: "ultima_modificacao",
  changed_by_name: "modificado_por",
  changedbyname: "modificado_por",
  created_by_name: "criado_por",
  createdbyname_form: "criado_por",
  completude: "Completude",
  faltante: "Faltante",
  v0001: null,
  v0002: null,
  v0003: null,
  v0005: null,
};

// Colunas de controle que sempre aparecem após os campos de formulário
const CONTROL_COLS = ["completude", "faltante"];

// Ordenação explícita das colunas geográficas (county → district → region → subregion → demais)
const GEO_COL_ORDER = ["county", "countycode", "district", "region", "subregion"];

// Colunas geográficas de metadado que devem sempre aparecer em camadas temáticas
const GEO_META_COLS = ["district", "region", "subregion"];

function translateColumn(key: string): string | null | undefined {
  if (key in COLUMN_TRANSLATIONS) return COLUMN_TRANSLATIONS[key];
  const lower = key.toLowerCase();
  if (lower in COLUMN_TRANSLATIONS) return COLUMN_TRANSLATIONS[lower];
  return undefined;
}

const filterTypes = Object.keys(operators) as Array<keyof typeof operators>;

function Filter({ field }: { field: string }) {
  const operatorLabels: Record<string, string> = {
    '=': 'Igual a',
    '<>': 'Diferente de',
    '><': 'Entre',
    '<': 'Menor que',
    '<=': 'Menor ou igual a',
    '>': 'Maior que',
    '>=': 'Maior ou igual a',
    'like': 'Contém',
    'ilike': 'Não contém',
    'isNull': 'É nulo'
  };
  const { filters, service } = usePainelDataGrid();

  function isBetweenComparison(other?: boolean) {
    const stateValue = filters.get(service)?.[field];
    return (stateValue?.comparison && stateValue?.comparison === "><") || other;
  }

  const [isBetween, setIsBetween] = useState(isBetweenComparison());

  function setValue(value: Record<string, any>) {
    const stateValue = filters.get(service)?.[field];
    if (value.comparison === "isNull") delete stateValue.value;
    if (value.comparison === "empty") {
      const values = filters.get(service);
      delete values[field];

      filters.set(service, {
        ...filters.get(service),
      });
      return;
    }
    const isBetween = isBetweenComparison(
      value.comparison && value.comparison === "><",
    );
    setIsBetween(isBetween);

    if (!isBetween) delete stateValue?.between;

    filters.set(service, {
      ...filters.get(service),
      [field]: { ...stateValue, ...value },
    });
  }

  return (
    <div className="z-50 flex h-6 w-full min-w-48" key={`filter-${field}`}>
      <Select
        defaultValue={filters.get(service)?.[field]?.comparison}
        onValueChange={(comparison) => setValue({ comparison })}
      >
        <SelectTrigger className="h-2 w-1/3 mr-[5px] rounded-none">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="empty">Limpar</SelectItem>
            {filterTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {operatorLabels[type] || type}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <input
        type="text"
        key={filters.get(service)?.[field]?.value}
        disabled={filters.get(service)?.[field]?.comparison === "isNull"}
        defaultValue={filters.get(service)?.[field]?.value}
        onChange={debounce((e) => setValue({ value: e.target.value }), 1_000)}
        className="w-full rounded-none border border-gray-200"
      />
      {isBetween && (
        <input
          type="text"
          key={filters.get(service)?.[field]?.between + isBetween}
          defaultValue={filters.get(service)?.[field]?.between}
          onChange={debounce(
            (e) => setValue({ between: e.target.value }),
            1_000,
          )}
          className="w-full rounded-none border border-gray-200"
        />
      )}
    </div>
  );
}

function HeaderField({ name: key }: { name: string }) {
  const { orderBy } = usePainelDataGrid();
  const [currentOrder, setOrder] = useState(orderBy.has(key) ? orderBy.get(key) : "");

  const orderIcon = currentOrder ? (currentOrder === "ASC" ? "↑" : "↓") : null;

  const setOrderBy = () => {
    orderBy.setField(key);
    const value = orderBy.get(key);
    setOrder(value);
  };

  return (
    <th className="cursor-pointer px-4 py-1 border-r border-gray-300 min-w-[150px]" key={key}>
      <p className="pb-1 font-semibold" onClick={setOrderBy}>{key} {orderIcon}</p>
      <Filter field={key} />
    </th>
  );
}

function MakeHeader({ properties }: { properties: { name: string; type: string }[] }) {
  const filteredProperties = properties?.filter(({ type }) => !type.includes("gml:"));
  return (
    <>
      <th className="px-4 py-1 border-r border-gray-300 w-12 min-w-[48px]"></th>
      {filteredProperties?.map?.(({ name }) => <HeaderField name={name} key={name} />)}
    </>
  );
}

type KeyType = string | { name: string; type?: string };

function MakeRow({
  properties,
  geometry,
  keys,
}: GeoJSON.Feature & { keys: KeyType[] }) {
  const form = useFormContext();
  const setBBox = () => {
    const bounds = bbox(geometry as GeoJSON.Polygon);
    form.setValue("map-extent", [
      [bounds[1], bounds[0]],
      [bounds[3], bounds[2]],
    ]);
  };
  if (!properties) return null;

  const displayKeys = keys?.map(k => typeof k === "string" ? k : k.name);

  return (
    <tr
      key={displayKeys?.join?.("-") + JSON.stringify(properties)}
      className="border-b bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-600"
    >
      <td className="px-4 py-2 border-r border-gray-200 text-center">
        <Tooltip title="Localizar no mapa" placement="right">
          <IoPinOutline
            onClick={setBBox}
            size={18}
            className="cursor-pointer hover:text-blue-600 transition-colors"
          />
        </Tooltip>
      </td>

      {displayKeys?.map?.((key) => (
        <td key={key} className="px-4 py-2 border-r border-gray-200 max-w-[200px] break-words">
          {properties[key]}
        </td>
      ))}
    </tr>
  );
}

export function extractDirectFeatures(data: any): GeoJSON.Feature[] | null {
  const geoms = data?.geometries;
  if (!geoms) return null;
  if (Array.isArray(geoms)) return geoms as GeoJSON.Feature[];
  if (Array.isArray((geoms as any)?.features))
    return (geoms as any).features as GeoJSON.Feature[];
  return null;
}

function ClientFilterControl({
  field,
  filter,
  onChange,
}: {
  field: string;
  filter: ClientFilter | undefined;
  onChange: (next: ClientFilter | null) => void;
}) {
  const setValue = (
    partial: Partial<ClientFilter> & { comparison?: string },
  ) => {
    if (partial.comparison === "empty") {
      onChange(null);
      return;
    }
    const next: ClientFilter = {
      comparison: partial.comparison ?? filter?.comparison ?? "",
      value: partial.value ?? filter?.value,
      between: partial.between ?? filter?.between,
    };
    if (next.comparison === "isNull") {
      next.value = undefined;
      next.between = undefined;
    }
    if (next.comparison !== "><") next.between = undefined;
    onChange(next);
  };

  const isBetween = filter?.comparison === "><";
  const isIsNull = filter?.comparison === "isNull";

  return (
    <div
      className="z-50 flex h-6 w-full min-w-48"
      key={`client-filter-${field}`}
    >
      <Select
        value={filter?.comparison || ""}
        onValueChange={(comparison) => setValue({ comparison })}
      >
        <SelectTrigger className="h-2 w-1/3 mr-[5px] rounded-none">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="empty">Limpar</SelectItem>
            {CLIENT_OPERATORS.map((op) => (
              <SelectItem key={op} value={op}>
                {CLIENT_OPERATOR_LABELS[op]}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <input
        type="text"
        key={`${field}-value-${filter?.value ?? ""}`}
        disabled={isIsNull}
        defaultValue={filter?.value ?? ""}
        onChange={debounce((e) => setValue({ value: e.target.value }), 400)}
        className="w-full rounded-none border border-gray-200"
      />
      {isBetween && (
        <input
          type="text"
          key={`${field}-between-${filter?.between ?? ""}`}
          defaultValue={filter?.between ?? ""}
          onChange={debounce(
            (e) => setValue({ between: e.target.value }),
            400,
          )}
          className="w-full rounded-none border border-gray-200"
        />
      )}
    </div>
  );
}

function ClientHeaderField({
  field,
  label,
  sort,
  onSort,
  filter,
  onFilter,
}: {
  field: string;
  label?: string;
  sort: "ASC" | "DESC" | null;
  onSort: () => void;
  filter: ClientFilter | undefined;
  onFilter: (next: ClientFilter | null) => void;
}) {
  const icon = sort ? (sort === "ASC" ? "↑" : "↓") : null;
  return (
    <th
      className="cursor-pointer px-4 py-1 border-r border-gray-300 min-w-[150px]"
      key={field}
    >
      <p className="pb-1 font-semibold" onClick={onSort}>
        {label ?? field} {icon}
      </p>
      <ClientFilterControl field={field} filter={filter} onChange={onFilter} />
    </th>
  );
}

function compareValues(a: unknown, b: unknown): number {
  const aBlank = isBlankCell(a);
  const bBlank = isBlankCell(b);
  if (aBlank && bBlank) return 0;
  if (aBlank) return 1;
  if (bBlank) return -1;
  const aNum = parseFloat(String(a));
  const bNum = parseFloat(String(b));
  if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
  return String(a).localeCompare(String(b), "pt-BR", { sensitivity: "base" });
}

const COMPLETENESS_INPUT_TYPES = new Set([
  "TextField", "NumberField", "EmailField", "TextAreaField",
  "DateField", "SelectField", "CheckboxField", "FileField", "CustomField",
]);
const NO_INFO_SUFFIX = "__noinfo";
const NO_INFO_VALUE_STR = "Sem informação";

function computeCompleteness(
  elements: any[],
  answerValues: Record<string, unknown>,
): { completude: string; faltante: string } {
  const inputFields = elements.filter((el) => COMPLETENESS_INPUT_TYPES.has(el.fieldType));
  const total = inputFields.length;
  if (total === 0) return { completude: "0%", faltante: "0" };

  const filled = inputFields.filter((el) => {
    const name = el.attributes?.name as string | undefined;
    if (!name) return false;
    if (answerValues[`${name}${NO_INFO_SUFFIX}`] === true) return true;
    const value = answerValues[name];
    if (value === NO_INFO_VALUE_STR) return true;
    return value !== undefined && value !== null && value !== "" && value !== false;
  }).length;

  return {
    completude: `${Math.round((filled / total) * 100)}%`,
    faltante: String(total - filled),
  };
}

function ScrollableTable({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-auto bg-gray-50">
        {children}
      </div>
      {footer && (
        <div className="border-t border-gray-200 bg-white p-2">
          {footer}
        </div>
      )}
    </div>
  );
}

function DataGridDirectContent({ features, themeId }: { features: GeoJSON.Feature[], themeId?: string | null }) {
  // Fetch forms associated with the theme (only for drawer-ge-wfs layers)
  const { data: rawForms } = useQuery({
    queryKey: ["forms-by-theme-datagrid", themeId],
    queryFn: async () => {
      const { data } = await httpClient.get(`/form/theme/${themeId}`);
      return Array.isArray(data) ? data : [];
    },
    enabled: !!themeId,
    staleTime: Infinity,
  });
  const forms: any[] = rawForms ?? [];

  // Fetch form details (attributes/labels) for column headers
  const formDetailQueries = useQueries({
    queries: forms.map((form: any) => ({
      queryKey: ["form-detail-datagrid", form.id],
      queryFn: async () => {
        const { data } = await httpClient.get(`/form/${form.id}`);
        return data;
      },
      staleTime: Infinity,
    })),
  });

  // Fetch the answer list for each form (returns metadata: id, creation, …)
  const answerListQueries = useQueries({
    queries: forms.map((form: any) => ({
      queryKey: ["answer-list-datagrid", form.id, themeId],
      queryFn: async () => {
        const { data } = await httpClient.get(`/form/${form.id}/theme/${themeId}/answer`);
        return { formId: form.id, items: Array.isArray(data) ? data : [] };
      },
    })),
  });

  // Flatten all answer references once the lists are loaded
  const answerListKey = answerListQueries.map((q) => q.dataUpdatedAt ?? 0).join("|");
  const allAnswerRefs = useMemo(() => {
    const refs: { formId: string; answerId: string }[] = [];
    for (const q of answerListQueries) {
      if (!q.data) continue;
      for (const item of q.data.items) {
        if (item.id) refs.push({ formId: q.data.formId, answerId: String(item.id) });
      }
    }
    return refs;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerListKey]);

  // Fetch full answer details for each answer — each returns { geomId, answer: {...} }
  const answerDetailQueries = useQueries({
    queries: allAnswerRefs.map(({ formId, answerId }) => ({
      queryKey: ["answer-detail-datagrid", answerId],
      queryFn: async () => {
        const { data } = await httpClient.get(`/form/${formId}/answer/${answerId}`);
        return data as { geomId: any; answer?: Record<string, unknown>; content?: unknown };
      },
      staleTime: Infinity,
    })),
  });

  // Stable keys for memoization
  const formDetailKey = formDetailQueries.map((q) => (q.isSuccess ? (q.data as any)?.id ?? "" : "")).join("|");
  const answerDetailKey = answerDetailQueries.map((q) => q.dataUpdatedAt ?? 0).join("|");

  // Build extra columns from form field attributes (skip layout-only fields)
  const extraColumns = useMemo(() => {
    const cols: { name: string; label: string }[] = [];
    const seen = new Set<string>();
    for (const q of formDetailQueries) {
      const attrs = (q.data as any)?.attributes ?? [];
      for (const field of attrs) {
        const fieldName = field?.attributes?.name;
        if (!NON_DATA_FIELD_TYPES.has(field.fieldType) && fieldName && !seen.has(fieldName)) {
          seen.add(fieldName);
          cols.push({ name: fieldName, label: field.attributes?.label || fieldName });
        }
      }
    }
    return cols;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formDetailKey]);

  // Build map: geomId -> merged field values from all answer details
  const answersByGeomId = useMemo(() => {
    const map: Record<string, Record<string, unknown>> = {};
    for (const q of answerDetailQueries) {
      const detail = q.data;
      if (!detail) continue;
      const geomId = String(detail.geomId ?? "");
      if (!geomId) continue;
      if (!map[geomId]) map[geomId] = {};
      let content: Record<string, unknown> = {};
      try {
        content = detail.answer ??
          (typeof detail.content === "string" ? JSON.parse(detail.content) : detail.content) ?? {};
      } catch (_) { /* */ }
      if (content && typeof content === "object") Object.assign(map[geomId], content);
    }
    return map;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerDetailKey]);

  // Flatten form elements for completeness computation (same dependency as extraColumns)
  const allFormElements = useMemo(() => {
    const elements: any[] = [];
    for (const q of formDetailQueries) {
      const attrs = (q.data as any)?.attributes ?? [];
      elements.push(...attrs);
    }
    return elements;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formDetailKey]);

  // Enrich features with form answers and freshly computed completude/faltante
  const enrichedFeatures = useMemo(() => {
    if (!extraColumns.length) return features;
    return features.map((f) => {
      const geomId = String(f.id ?? "");
      const formAnswers = answersByGeomId[geomId];
      if (!formAnswers) return f;
      const { completude, faltante } = allFormElements.length
        ? computeCompleteness(allFormElements, formAnswers)
        : { completude: "", faltante: "" };
      return {
        ...f,
        properties: { ...(f.properties ?? {}), ...formAnswers, completude, faltante },
      };
    });
  }, [features, extraColumns, answersByGeomId, allFormElements]);

  return (
    <FeatureTable
      features={enrichedFeatures}
      extraColumns={extraColumns}
      themeId={themeId}
    />
  );
}

type ExtraColumn = { name: string; label: string };

/**
 * Tabela de feições com filtro, ordenação e paginação client-side.
 *
 * É o corpo compartilhado pelos caminhos que recebem as feições já carregadas:
 * as camadas de tema do SIMM (`DataGridDirectContent`) e as camadas WMS sem
 * WFS (`DataGridWmsContent`). No caminho WFS quem pagina e filtra é o
 * GeoServer, então ele não passa por aqui.
 */
function FeatureTable({
  features,
  extraColumns = [],
  themeId = null,
  notice,
}: {
  features: GeoJSON.Feature[];
  extraColumns?: ExtraColumn[];
  themeId?: string | null;
  notice?: ReactNode;
}) {
  const { service, filters } = usePainelDataGrid();

  // Hidrata a partir do store para que os filtros persistam ao fechar
  // e reabrir a tabela e sejam visíveis para o mapa (GeoJsonLayer).
  const initialFilters =
    (filters.get(service)?.client_filters as ClientFiltersByField | undefined) ??
    {};

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(30);
  const [filtersByField, setFiltersByField] =
    useState<ClientFiltersByField>(initialFilters);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC" | null>(null);

  const keys = useMemo(() => {
    const set = new Set<string>();
    for (const f of features) {
      const props = (f?.properties ?? {}) as Record<string, unknown>;
      Object.keys(props).forEach((k) => set.add(k));
    }
    // Ensure all form columns appear even when a feature has no answer yet
    extraColumns.forEach((col) => set.add(col.name));
    // Always include completeness columns for form layers
    if (themeId) CONTROL_COLS.forEach((k) => set.add(k));
    // Always include district/region/subregion for themed layers so they appear
    // even when the API omits these keys from individual geometry properties
    if (themeId) GEO_META_COLS.forEach((k) => set.add(k));
    return Array.from(set);
  }, [features, extraColumns, themeId]);

  // Remove colunas ocultas e ordena: geo → formulário (ordem de definição) → controle
  const visibleKeys = useMemo(() => {
    const formColOrder = new Map(extraColumns.map((col, i) => [col.name, i]));
    const controlOrder = new Map(CONTROL_COLS.map((k, i) => [k, i]));
    const geoOrder = new Map(GEO_COL_ORDER.map((k, i) => [k, i]));
    const filtered = keys.filter((k) => translateColumn(k) !== null);
    // group: 0 = geo, 1 = form, 2 = control
    const group = (k: string) => {
      if (controlOrder.has(k)) return 2;
      if (formColOrder.has(k)) return 1;
      return 0;
    };
    return filtered.sort((a, b) => {
      const ag = group(a), bg = group(b);
      if (ag !== bg) return ag - bg;
      if (ag === 0) {
        const ao = geoOrder.get(a) ?? Infinity;
        const bo = geoOrder.get(b) ?? Infinity;
        return ao - bo;
      }
      if (ag === 1) return formColOrder.get(a)! - formColOrder.get(b)!;
      if (ag === 2) return controlOrder.get(a)! - controlOrder.get(b)!;
      return 0;
    });
  }, [keys, extraColumns]);

  // Publica os filtros no store sempre que mudarem, preservando flags como
  // `map_sync` que são alteradas pelo botão "Sincronizar Mapa".
  const publishFilters = (next: ClientFiltersByField) => {
    const current = filters.get(service) ?? {};
    filters.set(service, {
      ...current,
      client_filters: next,
    });
  };

  const setFilter = (field: string, next: ClientFilter | null) => {
    setPage(1);
    setFiltersByField((prev) => {
      const copy = { ...prev };
      if (!next) delete copy[field];
      else copy[field] = next;
      publishFilters(copy);
      return copy;
    });
  };

  const cycleSort = (field: string) => {
    setPage(1);
    if (sortField !== field) {
      setSortField(field);
      setSortOrder("ASC");
      return;
    }
    if (sortOrder === "ASC") {
      setSortOrder("DESC");
      return;
    }
    setSortField(null);
    setSortOrder(null);
  };

  const filtered = useMemo(
    () => applyClientFilters(features, filtersByField),
    [features, filtersByField],
  );

  const sorted = useMemo(() => {
    if (!sortField || !sortOrder) return [...filtered].reverse();
    const dir = sortOrder === "ASC" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = (a.properties as any)?.[sortField];
      const bv = (b.properties as any)?.[sortField];
      return compareValues(av, bv) * dir;
    });
  }, [filtered, sortField, sortOrder]);

  const paged = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize],
  );

  if (!features.length)
    return (
      <div className="p-4">
        {notice}
        <p className="text-sm text-muted-foreground">
          Nenhuma feição encontrada para esta camada.
        </p>
      </div>
    );

  return (
    <ScrollableTable
      footer={
        <Pagination
          total={sorted.length}
          pageSize={pageSize}
          current={page}
          onChange={(p, ps) => {
            setPage(p);
            setPageSize(ps);
          }}
          showTotal={(total) => `${total} feições`}
          hideOnSinglePage
          size="small"
        />
      }
    >
      {notice}
      <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400 rtl:text-right border-collapse">
        <thead className="sticky top-0 bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400 shadow-sm">
          <tr className="border-b-2 border-gray-300 dark:border-gray-700 dark:bg-gray-800">
            <th className="px-4 py-1 border-r border-gray-300 w-12 min-w-[48px]"></th>
            {visibleKeys.map((field) => (
              <ClientHeaderField
                key={field}
                field={field}
                label={translateColumn(field) ?? undefined}
                sort={sortField === field ? sortOrder : null}
                onSort={() => cycleSort(field)}
                filter={filtersByField[field]}
                onFilter={(next) => setFilter(field, next)}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {paged.map((feature, idx) => (
            <MakeRow
              {...feature}
              keys={visibleKeys}
              key={feature.id ?? `${page}-${idx}`}
            />
          ))}
        </tbody>
      </table>
    </ScrollableTable>
  );
}

function DataGridWfsContent() {
  const { service, filters, orderBy } = usePainelDataGrid();
  const { data, isSuccess } = useLayer(service);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(30);

  const xmlFilter = useMemo(
    () => filters.getBodyFilter(service) ?? "",
    [JSON.stringify(filters.get(service)), service],
  );

  const queryService = {
    // Sempre o caminho do próprio `getMap`. Reescrevê-lo para /<workspace>/wfs
    // quebra ambientes reais: no homologa esse endereço responde
    // GetCapabilities mas não conhece a camada, enquanto o /wms a atende.
    server: data?.getMap?.split?.("?")?.[0],
    page,
    pageSize,
    xmlFilter,
    orderBy,
    ...service,
  };

  const { data: featureCollection, isError } = GetFeature(queryService);
  const { data: featureType } = GetDescribeFeature(queryService);

  useEffect(() => {
    if (isError) {
      filters.delete(service);
    }
  }, [isError]);

  // O roteamento já sonda o WFS antes de chegar aqui, mas a sondagem olha o
  // GetCapabilities do serviço — a camada específica ainda pode ser recusada
  // (permissão, typeName inexistente). Nesse caso caímos no modo WMS em vez de
  // mostrar a tabela degradada de antes.
  if (isError || typeof featureCollection === "string")
    return <DataGridWmsContent />;

  if (!isSuccess) return null;

  const filteredFeatureType = featureType?.filter(({ type }) => !type.includes("gml:"));


  return (
    <ScrollableTable
      footer={
        <Pagination
          total={featureCollection?.totalFeatures || 0}
          pageSize={pageSize}
          current={page}
          onChange={(page, pageSize) => {
            setPage(page);
            setPageSize(pageSize);
          }}
          hideOnSinglePage
          size="small"
        />
      }
    >
      <table
        key={JSON.stringify({ featureCollection })}
        className="w-full text-left text-sm text-gray-500 dark:text-gray-400 rtl:text-right border-collapse"
      >
        <thead className="sticky top-0 bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400 shadow-sm">
          <tr className="border-b-2 border-gray-300 dark:border-gray-700 dark:bg-gray-800">
            <MakeHeader properties={featureType || []} />
          </tr>
        </thead>
        <tbody>
          {featureCollection?.features?.map((feature: any) => (
            <MakeRow {...feature} keys={filteredFeatureType || []} key={feature.id || Math.random()} />
          ))}
        </tbody>
      </table>
    </ScrollableTable>
  );
}

/**
 * Tabela de camadas publicadas só em WMS.
 *
 * Sem WFS não existe paginação nem ordenação no servidor, então buscamos as
 * feições da extensão inteira de uma vez (GetFeatureInfo com BUFFER cobrindo
 * todo o BBOX) e deixamos filtro/ordenação/paginação com a `FeatureTable`.
 *
 * Os filtros digitados continuam alimentando o `client_filters` do store, que é
 * o mesmo que o `getCqlFilter` converte em CQL_FILTER para o tile WMS — por
 * isso o "Sincronizar Mapa" passa a funcionar também neste caminho.
 */
function DataGridWmsContent() {
  const { service } = usePainelDataGrid();
  const { data, isSuccess } = useLayer(service);

  const server = data?.getMap?.split?.("?")?.[0];
  const layerName = getLayerName(data) ?? service?.layerName;
  const layerBBox = useMemo(() => getWmsBBox(data), [data]);

  const {
    data: featureInfo,
    isLoading,
    isError,
    error,
  } = GetFeatureInfoAll(
    { server, layerName },
    { bbox: layerBBox, enabled: isSuccess },
  );

  if (!isSuccess || isLoading)
    return (
      <p className="p-4 text-sm text-muted-foreground">Carregando dados…</p>
    );

  if (!layerBBox)
    return (
      <p className="p-4 text-sm text-muted-foreground">
        Não foi possível determinar a extensão desta camada para consultar os
        atributos.
      </p>
    );

  if (isError)
    return (
      <p className="p-4 text-sm text-muted-foreground">
        {(error as Error)?.message ??
          "Não foi possível consultar os atributos desta camada."}
      </p>
    );

  // Sem WFS, a leitura de atributos depende do GetFeatureInfo, que só devolve
  // o que o servidor efetivamente desenha no pixel consultado. Em camadas com
  // regra de escala no estilo (MaxScaleDenominator), na extensão completa nada
  // é desenhado e a resposta vem vazia — medido em homologação e no GeoSampa:
  // funciona em janelas de ~1 km e zera a partir de ~4 km. Por isso o vazio aqui
  // é explicado, e não apresentado como "camada sem feições".
  if (!featureInfo?.features?.length)
    return (
      <p className="p-4 text-sm text-muted-foreground">
        Esta camada não publica WFS. A leitura de atributos por WMS
        (GetFeatureInfo) não consegue listar as feições na extensão completa —
        para consultar os dados desta camada é preciso publicar o WFS do
        workspace dela no GeoServer.
      </p>
    );

  const notice = featureInfo.truncated ? (
    <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
      Esta camada não publica WFS: os atributos são lidos via WMS e a listagem
      pode estar incompleta. Use os filtros para reduzir o resultado.
    </p>
  ) : undefined;

  return <FeatureTable features={featureInfo.features} notice={notice} />;
}

export function DataGridContent() {
  const { service } = usePainelDataGrid();
  const { data } = useLayer(service);
  const { data: capabilities, isLoading: isCheckingWfs } =
    useGetCapabilities(service);

  const directFeatures = extractDirectFeatures(data);

  // themeId is the service id for drawer-ge-wfs (SIMM theme layers)
  const themeId = service?.type === "drawer-ge-wfs" ? (service?.id ?? null) : null;

  // Camadas com features já carregadas (ex.: drawer-ge-wfs / Assentamentos
  // Precários) não passam pelo fluxo WFS GetFeature — renderizamos
  // direto a partir de data.geometries.
  if (directFeatures && !data?.getMap) {
    return <DataGridDirectContent features={directFeatures} themeId={themeId} />;
  }

  // Antes de qualquer coisa, descobrimos se a camada tem WFS. Sem essa checagem
  // o caminho WFS era sempre tentado e, ao falhar, caía numa tabela degradada
  // (sem filtro e sem paginação) que nunca foi projetada para uso real.
  if (isCheckingWfs)
    return (
      <p className="p-4 text-sm text-muted-foreground">
        Verificando os serviços disponíveis para esta camada…
      </p>
    );

  if (capabilities && !capabilities.hasWFS) return <DataGridWmsContent />;

  return <DataGridWfsContent />;
}