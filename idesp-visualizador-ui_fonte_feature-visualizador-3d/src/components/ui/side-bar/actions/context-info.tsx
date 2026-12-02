import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { Modal, Tooltip, Spin } from "antd";
import { PiInfo } from "react-icons/pi";
import { httpClient } from "../../../../service/api";
import { createUrl } from "./save-context";

const CREATOR_FIELDS = [
  "createdBy",
  "createdByName",
  "criadoPor",
  "owner",
  "author",
  "usuarioCriacao",
];
const CREATOR_EMAIL_FIELDS = ["createdByEmail", "ownerEmail", "authorEmail"];
const CREATED_AT_FIELDS = ["creation", "createdAt", "dataCriacao"];
const UPDATED_BY_FIELDS = ["lastEditedBy", "updatedBy", "updatedByName"];
const UPDATED_AT_FIELDS = ["updatedAt", "lastUpdated", "dataAtualizacao", "lastModification", "changedByName"];

const PRIMARY_KEYS = new Set([
  "title",
  "description",
  ...CREATOR_FIELDS,
  ...CREATOR_EMAIL_FIELDS,
  ...CREATED_AT_FIELDS,
  ...UPDATED_BY_FIELDS,
  ...UPDATED_AT_FIELDS,
]);

const HIDDEN_FIELDS = new Set([
  "context",
  "catalog",
  "annotations",
  "dialogs",
  "folders",
  "bases",
  "sideBar",
  "groups",
  "color",
  "_id",
  "application",
]);

const SECONDARY_LABELS: Record<string, string> = {
  id: "ID",
  def: "Template padrão",
  favorite: "Favorito",
};

function pick(data: Record<string, unknown>, keys: string[]): unknown {
  for (const k of keys) {
    const v = data[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

function formatScalar(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export const ContextInfoBtn = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const contexto = useMemo(
    () => new URLSearchParams(location.search).get("contexto"),
    [location.search],
  );

  const url = createUrl(contexto);
  const { data, isLoading } = useQuery({
    queryKey: ["context-map-info-modal", { url, contexto }],
    queryFn: async () => {
      const { data } = await httpClient.get(url);
      return data;
    },
    enabled: open && !!contexto,
  });

  const summary = useMemo(() => {
    if (!data || typeof data !== "object") return null;
    const d = data as Record<string, unknown>;
    return {
      title: d.title,
      description: d.description,
      createdByName: d.createdByName,
      createdByEmail: pick(d, CREATOR_EMAIL_FIELDS),
      createdAt: pick(d, CREATED_AT_FIELDS),
      updatedBy: pick(d, UPDATED_BY_FIELDS),
      updatedAt: pick(d, UPDATED_AT_FIELDS),
      lastModification: d.lastModification,
      changedByName: d.changedByName,
    };
  }, [data]);

  const otherEntries = useMemo(() => {
    if (!data || typeof data !== "object") return [] as Array<[string, unknown]>;
    return Object.entries(data).filter(
      ([key, value]) =>
        !PRIMARY_KEYS.has(key) &&
        !HIDDEN_FIELDS.has(key) &&
        value !== undefined &&
        value !== null &&
        value !== "",
    );
  }, [data]);

  return (
    <>
      <Tooltip placement="right" title="Informações do contexto">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
        >
          <PiInfo size={20} color="gray" />
        </button>
      </Tooltip>
      <Modal
        title="Informações do contexto"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={460}
      >
        {!contexto ? (
          <p className="text-sm text-gray-500">
            Este contexto ainda não foi salvo.
          </p>
        ) : isLoading ? (
          <div className="flex justify-center py-6">
            <Spin />
          </div>
        ) : !summary ? (
          <p className="text-sm text-gray-500">
            Nenhuma informação disponível.
          </p>
        ) : (
          <dl className="grid grid-cols-[140px_1fr] gap-x-3 gap-y-2 text-sm">
            {summary.title != null && (
              <Row label="Título" value={formatScalar(summary.title)} />
            )}
            {summary.description != null && (
              <Row label="Descrição" value={formatScalar(summary.description)} />
            )}
            <Row
              label="Criado por"
              value={formatScalar(summary.createdByName)}
            />
            <Row label="Criado em" value={formatDate(summary.createdAt)} />
            {summary.changedByName != null && (
              <Row
                label="Última edição por"
                value={formatScalar(summary.changedByName)}
              />
            )}
            {summary.lastModification != null && (
              <Row label="Atualizado em" value={formatDate(summary.lastModification)} />
            )}
            {/*
            {otherEntries.map(([key, value]) => (
              <Row
                key={key}
                label={SECONDARY_LABELS[key] ?? key}
                value={formatScalar(value)}
              />
            ))}
            */}
          </dl>
        )}
      </Modal>
    </>
  );
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-medium text-gray-600">{label}</dt>
      <dd className="break-words text-gray-900">{value}</dd>
    </>
  );
}

ContextInfoBtn.pluginName = "Informações do contexto";
