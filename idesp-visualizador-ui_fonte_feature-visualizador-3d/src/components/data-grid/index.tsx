/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { IoCloseSharp } from "react-icons/io5";
import { LuDownload } from "react-icons/lu";
import { MdOutlineMap } from "react-icons/md";
import { Modal, Tooltip } from "antd";
import { useForm } from "react-hook-form";
import { getTitle } from "../layer-painel/components/folder/folder-item";
import { useLayer } from "../layer-painel/components/folder/hook";
import { usePainelDataGrid } from "./hook/usePainelDataGrid";
import { DataGridContent, extractDirectFeatures } from "./content";
import { ClientFiltersByField, applyClientFilters } from "./helpers/client-filter";
import { useGetCapabilities } from "../../hooks/useGeoservice";
import { proxyClient } from "../../service/api";
import { useKc } from "../../service/auth/useKc";
import { cn } from "../../utils/cn";
import { FormLabel } from "../ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface DownloadFormValues {
  typeFile: string;
}

// A tabela flutuante usa zIndex 9999; o modal de download precisa ficar acima dela.
const DOWNLOAD_MODAL_Z_INDEX = 10050;

function getFileExtension(typeFile: string): string {
  const type = typeFile.toLowerCase();
  switch (type) {
    case "shape-zip":
      return ".zip";
    case "kml":
      return ".kml";
    case "csv":
      return ".csv";
    case "application/json":
      return ".json";
    case "gml3":
      return ".gml";
    default:
      return `.${type.split("/").pop() || "file"}`;
  }
}

function transformUrl(url: string, typeFile: string): string {
  const baseUrl = url
    .split("?")[0]
    .replace("/ows", "/wfs")
    .replace("/wms", "/wfs")
    .replace("/zee_d4", "");
  return `${baseUrl}?service=WFS&outputFormat=${typeFile}`;
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function DataGrid() {
  const { isOpen, toggle, service, filters } = usePainelDataGrid();
  const { data } = useLayer(service);
  const { data: capabilitiesData } = useGetCapabilities(service);
  const form = useForm<DownloadFormValues>();

  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef({ active: false, startX: 0, startY: 0, initX: 0, initY: 0 });

  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const { hasResourceRole } = useKc();
  const isAdmin = hasResourceRole("ADMIN") || hasResourceRole("GESTOR");

  const hasWfsDownload = !!capabilitiesData?.hasWFS;
  // Camadas "Simm drawer service" (temas com feições já carregadas) só
  // podem ser baixadas por administradores.
  const isDrawerService = service?.type === "drawer-ge-wfs";
  const directFeatures = !hasWfsDownload ? extractDirectFeatures(data) : null;
  const hasDirectDownload =
    !!directFeatures?.length && (!isDrawerService || isAdmin);

  const downloadDirectFeatures = () => {
    const clientFilters =
      (filters.get(service)?.client_filters as ClientFiltersByField | undefined) ?? {};
    const filtered = applyClientFilters(directFeatures ?? [], clientFilters);
    const geoJson = { type: "FeatureCollection", features: filtered };
    const blob = new Blob([JSON.stringify(geoJson)], {
      type: "application/json",
    });
    triggerBlobDownload(blob, `${getTitle(data) || "dados"}.geojson`);
  };

  const submitWfsDownload = async ({ typeFile }: DownloadFormValues) => {
    const xmlFilter = filters.getBodyFilter(service) ?? "";
    const typeName = service.layerName;
    const xmlBody = `<wfs:GetFeature service="WFS" version="1.1.0" xmlns:gml="http://www.opengis.net/gml" xmlns:wfs="http://www.opengis.net/wfs" xmlns:ogc="http://www.opengis.net/ogc" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.1.0/wfs.xsd"><wfs:Query typeName="${typeName}" srsName="EPSG:4326"><ogc:Filter>${xmlFilter}</ogc:Filter></wfs:Query></wfs:GetFeature>`;

    try {
      const response = await proxyClient.post(
        transformUrl(data.getMap, typeFile),
        xmlBody,
        {
          headers: { "Content-Type": "application/xml" },
          responseType: "blob",
        },
      );

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });

      const extension = getFileExtension(typeFile);
      triggerBlobDownload(blob, `${typeName || getTitle(data) || "download"}${extension}`);
      setIsDownloadModalOpen(false);
    } catch (error) {
      console.log("error", error);
    }
  };

  const handleDownloadClick = () => {
    if (hasWfsDownload) setIsDownloadModalOpen(true);
    else if (hasDirectDownload) downloadDirectFeatures();
  };

  const directDownloadBlockedByRole =
    !!directFeatures?.length && isDrawerService && !isAdmin;
  const downloadTooltip = directDownloadBlockedByRole
    ? "Download disponível apenas para administradores"
    : "Baixar dados da tabela";

  const mapSync = !!filters.get(service)?.map_sync;

  const toggleMapSync = () => {
    const old = filters.get(service);
    filters.set(service, {
      ...old,
      map_sync: !old?.map_sync,
    });
  };

  // Set initial position when opened
  useEffect(() => {
    if (isOpen) {
      setPos({
        x: Math.round(window.innerWidth * 0.05),
        y: Math.round(window.innerHeight * 0.05),
      });
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(service, false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, service, toggle]);

  // Global mouse tracking for drag
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!drag.current.active) return;
      setPos({
        x: drag.current.initX + (e.clientX - drag.current.startX),
        y: drag.current.initY + (e.clientY - drag.current.startY),
      });
    };
    const onUp = () => { drag.current.active = false; };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, []);

  const onHandleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    drag.current = { active: true, startX: e.clientX, startY: e.clientY, initX: pos.x, initY: pos.y };
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        width: "90vw",
        height: "90vh",
        minWidth: 400,
        minHeight: 300,
        resize: "both",
        overflow: "hidden",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        background: "white",
        borderRadius: 8,
        border: "1px solid #e5e5e5",
        boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
      }}
    >
      <div
        className="flex shrink-0 cursor-move select-none items-center justify-between border-b bg-white px-4 py-3"
        onMouseDown={onHandleMouseDown}
      >
        <span className="text-base font-semibold">{getTitle(data)}</span>
        <div className="flex items-center gap-3">
          <Tooltip title="Sincronizar Mapa">
            <button
              onClick={toggleMapSync}
              className={cn(
                "rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100 focus:outline-none",
                mapSync && "bg-Secondary-600 text-Secondary-50 opacity-100",
              )}
              aria-label="Sincronizar mapa com os filtros da tabela"
            >
              <MdOutlineMap size="1.25rem" />
            </button>
          </Tooltip>
          <Tooltip title={downloadTooltip}>
            <button
              onClick={handleDownloadClick}
              disabled={!hasWfsDownload && !hasDirectDownload}
              className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Baixar dados"
            >
              <LuDownload size="1.25rem" />
            </button>
          </Tooltip>
          <span className="mx-1 h-5 w-px bg-gray-300" aria-hidden="true" />
          <button
            onClick={() => toggle(service, false)}
            className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none"
            aria-label="Fechar"
          >
            <IoCloseSharp size="1.5rem" />
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <DataGridContent key="table" />
      </div>
      {hasWfsDownload && (
        <Modal
          title="Baixar arquivo"
          open={isDownloadModalOpen}
          onCancel={() => setIsDownloadModalOpen(false)}
          onOk={form.handleSubmit(submitWfsDownload)}
          zIndex={DOWNLOAD_MODAL_Z_INDEX}
        >
          <form className="flex flex-col gap-2">
            <FormLabel className="flex gap-2">Tipo de arquivo</FormLabel>
            <Select
              onValueChange={(value: string) => form.setValue("typeFile", value)}
            >
              <SelectTrigger className="h-6 w-96 ring-2 ring-slate-50 focus:ring-slate-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ zIndex: DOWNLOAD_MODAL_Z_INDEX + 50 }}>
                <SelectGroup>
                  {(capabilitiesData?.allowedOutput ?? []).map((file: string) => (
                    <SelectItem
                      key={file}
                      value={file}
                      style={{ zIndex: DOWNLOAD_MODAL_Z_INDEX + 60 }}
                    >
                      {file}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </form>
        </Modal>
      )}
    </div>
  );
}
