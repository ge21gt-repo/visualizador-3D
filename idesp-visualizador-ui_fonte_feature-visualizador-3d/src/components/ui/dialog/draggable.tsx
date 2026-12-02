import {
  BorderOutlined,
  CloseOutlined,
  ColumnHeightOutlined,
  MinusOutlined,
  SwitcherOutlined
} from "@ant-design/icons";
import { Button, Modal, Typography } from "antd";
import {
  CSSProperties,
  PropsWithChildren,
  useEffect,
  useMemo,
  useState
} from "react";
import Draggable, { DraggableProps } from "react-draggable";
import { Stack } from "../Stack";
import { MdOutlineMap } from "react-icons/md";
import { LuDownload } from "react-icons/lu";
import { usePainelDataGrid } from "../../data-grid/hook/usePainelDataGrid";
import { cn } from "../../../utils/cn";
import { useForm } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../select";
import { FormLabel } from "../form";
import { proxyClient } from "../../../service/api";
import { useGetCapabilities } from "../../../hooks/useGeoservice";
import { useLayer } from "../../layer-painel/components/folder/hook";

interface ModalDraggableProps {
  open: boolean;
  closable?: boolean;
  hideFullscreen?: boolean;
  hideMinimize?: boolean;
  rtl?: boolean;
  title?: string;
  invalidateKeyToRefresh?: string[];
  draggableProps?: Partial<DraggableProps>;
  contentStyle?: CSSProperties;
  onClose: () => void;
  onFullscreen?: (isFullscreen: boolean) => void;
  size?: { height: number };
}

interface FormValues {
  typeFile: string;
}

const { Text } = Typography;

const getFileExtension = (typeFile: string): string => {
  const type = typeFile.toLowerCase();
  switch (type) {
    case 'shape-zip':
      return '.zip';
    case 'kml':
      return '.kml';
    case 'csv':
      return '.csv';
    case 'application/json':
      return '.json';
    case 'gml3':
      return '.gml';
    default:
      return `.${type.split('/').pop() || 'file'}`;
  }
};

export const ModalDraggable = ({
  open,
  draggableProps,
  hideFullscreen,
  hideMinimize,
  rtl,
  title,
  children,
  closable,
  contentStyle,
  onClose,
  onFullscreen,
  size
}: ModalDraggableProps & PropsWithChildren) => {
  const [isDraggable, setIsDraggable] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMinimize, setIsMinimize] = useState(false);
  const [fullscreenClosed, setFullscreenClosed] = useState(false);
  const form = useForm<FormValues>();

  const handleChangeFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    onFullscreen && onFullscreen(!isFullscreen);
    if (isFullscreen) setFullscreenClosed(true);
  };

  const handleChangeMinimize = () => {
    setIsMinimize(!isMinimize);
  };
  const { service, filters } = usePainelDataGrid();

  const { data: capabilitesData } = useGetCapabilities(service);

  const [sync, setSync] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const syncMap = () => {
    const old = filters.get(service);
    const isSync = !old?.map_sync;
    setSync(isSync);
    filters.set(service, {
      ...old,
      map_sync: isSync
    });
  };

  useEffect(() => {
    if (fullscreenClosed) setFullscreenClosed(false);
  }, [fullscreenClosed]);

  const noMinimized = isMinimize ? window.innerHeight - 60 : 0;

  const handleButtonClick = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };
  const { data: layer } = useLayer(service);

  const transformUrl = (url: string, typeFile: string): string => {
    const baseUrl = url
      .split("?")[0]
      .replace("/ows", "/wfs")
      .replace("/wms", "/wfs")
      .replace("/zee_d4", "");
    const newUrl = `${baseUrl}?service=WFS&outputFormat=${typeFile}`;
    return newUrl;
  };

  const xmlFilter = useMemo(
    () => filters.getBodyFilter(service) ?? "",
    [JSON.stringify(filters.get(service)), service]
  );

  const onSubmit = async (data: FormValues) => {
    const typeName = service.layerName;
    const xmlBody = `<wfs:GetFeature service="WFS" version="1.1.0" xmlns:gml="http://www.opengis.net/gml" xmlns:wfs="http://www.opengis.net/wfs" xmlns:ogc="http://www.opengis.net/ogc" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.1.0/wfs.xsd"><wfs:Query typeName="${typeName}" srsName="EPSG:4326"><ogc:Filter>${xmlFilter}</ogc:Filter></wfs:Query></wfs:GetFeature>`;

    try {
      const response = await proxyClient.post(
        transformUrl(layer.getMap, data.typeFile),
        xmlBody,
        {
          headers: { "Content-Type": "application/xml" },
          responseType: "blob"
        }
      );

      const blob = new Blob([response.data], {
        type: response.headers["content-type"]
      });

      const downloadUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = downloadUrl;

      const extension = getFileExtension(data.typeFile);
      const fileName = `${typeName || 'download'}${extension}`;
      link.setAttribute('download', fileName);

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

    } catch (error) {
      console.log("error", error);
    }
  };

  const [position, setPos] = useState({ x: 0, y: 0 });

  if (!open) return null;

  return (
    <Draggable
      disabled={!isDraggable || isMinimize}
      bounds="parent"
      onDrag={(e, data) => {
        setPos({ x: data.x, y: data.y });
      }}
      position={
        isFullscreen
          ? { x: 0, y: noMinimized ?? 0 }
          : fullscreenClosed
            ? draggableProps?.defaultPosition
            : isMinimize
              ? { x: 60, y: window.innerHeight - 60 }
              : position
      }
      {...draggableProps}
    >
      <div
        style={{
          display: open ? "block" : "none",
          position: "absolute",
          overflow: "auto",
          backgroundColor: "#fff",
          border: "1px solid #e5e5e5",
          boxShadow:
            "0 1px 2px rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)",
          borderRadius: isFullscreen ? 0 : 4,
          maxWidth: isFullscreen ? "100%" : undefined,
          maxHeight: isFullscreen && !isMinimize ? "100%" : undefined,
          width: isFullscreen
            ? "100%"
            : isMinimize
              ? "30%"
              : size?.width ?? "60%",
          height: isFullscreen && !isMinimize ? size?.width ?? "100%" : "auto",
          zIndex: 49,
          right: rtl ? 0 : undefined
        }}
      >
        <Stack
          $gap={4}
          $justify="space-between"
          $padding={16}
          $background="#fff"
          className="sticky top-0 z-50"
          style={{ flex: 0 }}
          onMouseEnter={() => setIsDraggable(true)}
          onMouseLeave={() => setIsDraggable(false)}
          onMouseUp={() => setIsDraggable(false)}
        >
          {title && <Text strong>{title}</Text>}
          <div className="flex gap-4">
            <Button
              onClick={syncMap}
              title="Sincronizar Mapa"
              type="text"
              className={cn("", sync && "bg-Secondary-600 text-Secondary-50")}
              size="small"
              icon={<MdOutlineMap style={{ fontSize: 16 }} />}
            />
            <Button
              disabled={!capabilitesData?.hasWFS}
              onClick={handleButtonClick}
              title="Download"
              type="text"
              className={cn(
                "",
                isModalOpen && "bg-Secondary-600 text-Secondary-50"
              )}
              size="small"
              icon={<LuDownload style={{ fontSize: 16 }} />}
            />
            <Modal
              title="Baixar arquivo"
              open={isModalOpen}
              onCancel={handleModalClose}
              onOk={form.handleSubmit(onSubmit)}
              className="z-10"
            >
              <form className="flex flex-col gap-2">
                <Select
                  onValueChange={(value: string) =>
                    form.setValue("typeFile", value)
                  }
                >
                  <FormLabel className="flex gap-2">Tipo de arquivo</FormLabel>
                  <SelectTrigger className=" h-6 w-96 ring-2 ring-slate-50 focus:ring-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ zIndex: 9999 }}>
                    <SelectGroup>
                      {(capabilitesData?.allowedOutput ?? []).map(
                        (file: string) => (
                          <SelectItem
                            key={file}
                            value={file}
                            style={{ zIndex: 99999 }}
                          >
                            {file}
                          </SelectItem>
                        )
                      )}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </form>
            </Modal>
            {!hideMinimize && (
              <Button
                title={isMinimize ? "Expandir conteúdo" : "Minimizar conteúdo"}
                type="text"
                size="small"
                onClick={handleChangeMinimize}
                className={cn(
                  "",
                  isMinimize && "bg-Secondary-600 text-Secondary-50"
                )}
                icon={
                  isMinimize ? (
                    <ColumnHeightOutlined style={{ fontSize: 16 }} />
                  ) : (
                    <MinusOutlined style={{ fontSize: 16 }} />
                  )
                }
              />
            )}

            {!hideFullscreen && (
              <Button
                title={isFullscreen ? "Sair do modo tela cheia" : "Tela cheia"}
                type="text"
                size="small"
                onClick={handleChangeFullscreen}
                className={cn(
                  "",
                  isFullscreen && "bg-Secondary-600 text-Secondary-50"
                )}
                icon={
                  isFullscreen ? (
                    <SwitcherOutlined style={{ fontSize: 16 }} />
                  ) : (
                    <BorderOutlined style={{ fontSize: 16 }} />
                  )
                }
              />
            )}

            {closable && (
              <Button
                title="Fechar"
                type="text"
                size="small"
                onClick={onClose}
                icon={<CloseOutlined style={{ fontSize: 16 }} />}
              />
            )}
          </div>
        </Stack>

        <div
          style={{
            ...contentStyle,
            overflow: "auto",
            height: isMinimize ? 0 : "90%"
          }}
        >
          {children}
        </div>
      </div>
    </Draggable>
  );
};
