import { PiDotsSixVerticalBold } from "react-icons/pi";
import { FaList, FaRegClock } from "react-icons/fa";
import { Render } from "../../../../utils/render-components";
import { Dropdown, Tooltip } from "antd";
import { get, useFormContext } from "react-hook-form";
import { ItemType } from "antd/es/menu/interface";
import { PropsWithChildren, useEffect, useMemo, useRef, useState } from "react";
import { camadaSoNo3D } from "../../../../utils/camada-so-no-3d";
import { trocarRelevo, useMapType, useRelevo, useViewer3D } from "../../../Map/leaflet";
import { cn, uriBuilderByLocation } from "../../../../utils/cn";
import { useLayer } from "./hook";
import { useAddLayerModal } from "../../../ui/dialog/triggers/add-layer";
import { useLocation, useNavigate } from "react-router-dom";
import { GeomNames } from "../../../Map/edit-geom-simm";
import { getIdentifier } from "../../../ui/Catalog/components/Card";
import { Input } from "../../../ui/input";
import { usePainelDataGrid } from "../../../data-grid/hook/usePainelDataGrid";
import { usePainel } from "../../hook";
import { STYLING_KEY, StylingBoard } from "../tabs/styling";
import { BiInfoCircle, BiPencil, BiTrash } from "react-icons/bi";
import { GrConfigure } from "react-icons/gr";
import { MoveDiagonal, Table2Icon, AlertTriangle } from "lucide-react";
import { IoColorPaletteOutline } from "react-icons/io5";
import { useLoadTimeline } from "../../../timeline";
import { bbox } from "@turf/turf";
import { CreateFeatureMode, EDITABLE_RULES } from "../../../Map/popup/identify/wfst/edit-feature";
import { useKc } from "../../../../service/auth/useKc";
import ColorPicker from "../tabs/dialog/create-edit/color-picker";

export function getTitle(record: any) {
  const title =
    record?.["dc:title"] ||
    record?.["Layer"]?.["Title"] ||
    record?.["Title"] ||
    record?.["name"] ||
    record?.["title"];
  if (title || !record?.catalog) return title;

  return getTitle(record?.catalog);
}
export function getAbstract(record: any) {
  const title =
    record?.["dct:abstract"] ||
    record?.["dc:abstract"] ||
    record?.["Abstract"] ||
    record?.["description"];
  if (title || !record?.catalog) return title;

  return getAbstract(record?.catalog);
}

function TooltipIf({
  bool,
  title,
  children,
}: PropsWithChildren<{ bool: boolean; title: string }>) {
  if (bool) return <Tooltip title={title}>{children}</Tooltip>;

  return children;
}

// Camadas que suportam a tabela "Consultar Dados":
// - "ows": consulta via WFS GetFeature.
// - "drawer-ge-wfs": camadas SIMM de tema (mesma característica da
//   "Assentamentos Precários") cujas feições já vêm carregadas em
//   data.geometries e são renderizadas de forma tabular.
const TABULAR_SERVICE_TYPES = ["ows", "drawer-ge-wfs"];

export function supportsDataTable(props: any): boolean {
  return TABULAR_SERVICE_TYPES.includes(props?.service?.type);
}

export function makeItemTable(
  _data: any,
  props: any,
  _form?: any
): (ItemType & { Icon: any })[] {
  if (supportsDataTable(props)) {
    return [
      {
        key: "open-table",
        label: "Consultar Dados",
        Icon: Table2Icon,
      },
    ];
  }

  return [];
}

export function getBounds(data: any) {
  if (data?.["EX_GeographicBoundingBox"]) {
    const bbox = data["EX_GeographicBoundingBox"];
    const [west, east, south, north] = [
      bbox.westBoundLongitude,
      bbox.eastBoundLongitude,
      bbox.southBoundLatitude,
      bbox.northBoundLatitude,
    ];
    return [
      [south, west],
      [north, east],
    ];
  }
  if (data?.catalog) {
    const bbox = data.catalog?.["ows:BoundingBox"];
    return [
      bbox?.["ows:LowerCorner"].split(" "),
      bbox?.["ows:UpperCorner"].split(" "),
    ];
  }
  return [];
}

export function makePanTo(
  data: any,
  id: any,
  form: any
): (ItemType & { Icon: any })[] {
  if (data?.["EX_GeographicBoundingBox"]) {
    const bbox = data["EX_GeographicBoundingBox"];
    const [west, east, south, north] = [
      bbox.westBoundLongitude,
      bbox.eastBoundLongitude,
      bbox.southBoundLatitude,
      bbox.northBoundLatitude,
    ];
    return [
      {
        key: `pan-to-${id}`,
        label: "Mover para extensão da camada",
        Icon: MoveDiagonal,
        onClick: () =>
          form.setValue("map-extent", [
            [north, east],
            [south, west],
          ]),
      },
    ];
  }
  if (data?.catalog) {
    const bbox = data.catalog?.["ows:BoundingBox"];

    return [
      {
        key: `pan-to-${id}`,
        label: "Mover para extensão da camada",
        Icon: MoveDiagonal,
        onClick: () =>
          form.setValue("map-extent", [
            bbox?.["ows:UpperCorner"].split(" "),
            bbox?.["ows:LowerCorner"].split(" "),
          ]),
      },
    ];
  }
  return [];
}

// Componente wrapper para o drag functionality
// No 2D o nome da camada é cortado em 25 letras (comportamento original do
// IDESP). No 3D o painel acompanha a largura da tela (layer-painel/largura.ts),
// então o nome vai inteiro e só é cortado com "..." pelo CSS (truncate) quando
// não couber (16/12, Renato). O nome completo segue no balão do mouse.
function encurtarTitulo(title: string, isCesium: boolean) {
  if (isCesium || !(title?.length > 25)) return title;
  return title.slice(0, 25) + "...";
}

function DraggableWrapper({ children }: PropsWithChildren) {
  // Como não temos mais o useDraggable hook, este wrapper
  // simplesmente renderiza os children sem funcionalidade de drag
  // O drag será gerenciado pelo componente Draggable no nível superior
  return <>{children}</>;
}

export function FolderItem(props: any & { dragHandleProps?: any }) {
  const { toggle: toggleTable } = usePainelDataGrid();
  const form = useFormContext();
  const keyItem = props.id + "." + props.index;

  // Camadas de Jundiaí que não existem sobre o relevo MDS: construções atuais (cinza,
  // reunião de 09/11) e, desde 21/12 (Renato), também os potenciais CA básico e CA
  // máximo e a Taxa de Ocupação. No MDS o olho fica travado, e trocar para ele
  // desliga a camada. No MDT e em "2D (Sem Relevo)" elas ficam livres.
  // No mapa 2D elas e os sombreados MDS/MDT ficam travados e sem desenho, mas guardam o
  // ligado/desligado para a volta ao 3D (22/12, Renato; ver camadaSoNo3D).
  const relevo = useRelevo((estado) => estado.relevo);
  const { isCesium } = useMapType();
  const foraDoMds =
    ["atual", "basico", "potencial"].includes(props?.service?.modo) ||
    props?.tileLayer === "TaxaOcupacaoJundiaiLayer" ||
    props?.tileLayer === "ModeloJundiaiLayer";
  const travadoNoMds = isCesium && foraDoMds && relevo === "mds";
  const travadoNo2D = !isCesium && camadaSoNo3D(props);
  const travado = travadoNoMds || travadoNo2D;
  useEffect(() => {
    if (!travadoNoMds) return;
    const key = keyItem + ".options";
    const item = form.getValues(key);
    if (item?.visible) form.setValue(key, { ...item, visible: false });
  }, [travadoNoMds, keyItem, form]);

  // Camada vinculada a um relevo (sombreado MDS/MDT, 10/12): no 3D, ligá-la troca o
  // relevo para o mesmo modelo, e o menu "Parâmetros de Relevo" acompanha. Se depois
  // o relevo mudar (pelo menu ou por outro sombreado), ela se desliga, para a sombra
  // nunca ficar sobre o relevo errado. Ligada no 2D, o relevo troca ao entrar no 3D.
  const relevoVinculado: "mds" | "mdt" | undefined = props?.service?.relevo;
  const viewer = useViewer3D((estado) => estado.viewer);
  const trocandoRelevo = useRelevo((estado) => estado.trocando);
  const visivel = !!props?.options?.visible;
  const viewerVisto = useRef<unknown>(null);
  useEffect(() => {
    if (!relevoVinculado || !isCesium || !viewer) return;
    const acabouDeEntrar = viewerVisto.current !== viewer;
    viewerVisto.current = viewer;
    if (!visivel || trocandoRelevo || relevo === relevoVinculado) return;
    if (acabouDeEntrar) {
      void trocarRelevo(viewer, relevoVinculado, false, useRelevo.getState().nuvem);
      return;
    }
    const key = keyItem + ".options";
    const item = form.getValues(key);
    if (item?.visible) form.setValue(key, { ...item, visible: false });
  }, [relevoVinculado, isCesium, viewer, visivel, trocandoRelevo, relevo, keyItem, form]);

  const toggleVisible = () => {
    if (travado) return;
    const key = keyItem + ".options";
    const item = form.getValues(key);
    form.setValue(key, {
      ...item,
      visible: !item.visible,
    });
    if (!item.visible && relevoVinculado && isCesium && viewer && relevo !== relevoVinculado)
      void trocarRelevo(viewer, relevoVinculado, false, useRelevo.getState().nuvem);
  };
  const toggleProperties = () => {
    const key = keyItem + ".options.itemProperties";
    const item = form.getValues(key);
    form.setValue(key, {
      ...item,
      open: !item.open,
    });
  };

  const { toggleSub } = usePainel();

  const openStyleServiceModal = () => {
    form.setValue(STYLING_KEY, keyItem);
    toggleSub(StylingBoard.displayName);
  };

  const { options } = props;

  const { data, isError, isLoading } = useLayer(props?.service);

  // Pra WMS/CSW/etc. o título normalmente vem do GetCapabilities (getTitle(data))
  // ou de props.title. Camadas sem um serviço "consultável" (ex.: 3D, cuja
  // useLayer/getService retorna null de propósito) não têm nenhum dos dois —
  // cai pro título/nome definido na própria camada (service.title/service.name).
  const title: string = getIdentifier(
    getTitle(data) || props.title || props?.service?.title || props?.service?.name
  );
  const shortTitle = encurtarTitulo(title, isCesium);
  const { toggle, setId } = useAddLayerModal();

  const openServiceModal = () => {
    setId(keyItem);
    toggle();
  };
  const location = useLocation();
  const serviceId = props?.service?.id;
  const themeId = useMemo(
    () => new URLSearchParams(location.search).get("themeId"),
    [location.search]
  );
  const navigate = useNavigate();
  const enableEdit = () => {
    if (serviceId && (!themeId || themeId !== serviceId))
      navigate(
        uriBuilderByLocation(location, {
          themeId: serviceId,
        })
      );
    else
      navigate(
        uriBuilderByLocation(location, {
          themeId: "",
        })
      );
  };
  const locateFeatures = () => {
    const [west, south, east, north] = bbox(data.geometries);
    form.setValue("map-extent", [
      [north, east],
      [south, west],
    ]);
  };

  const actions = {
    "open-table": () => {
      toggleTable(props?.service);
    },
    identify: () => {
      form.setValue(
        props.id + "." + props.index + ".options.identify",
        !props?.options?.identify
      );
    },
    "create-polygon": enableEdit,
    "locate-features": locateFeatures,
    "open-properties": toggleProperties,
    "edit-style-service": openStyleServiceModal,
    "edit-service": openServiceModal,
    "remove-layer": () => {
      const items = form
        .getValues(props.id)
        .filter((_: any, i: any) => i != props.index);
      form.setValue(props.id, items);
    },
  };

  const folders = form.watch("folders");
  const [open, setOpen] = useState(false);

  const copyToFolder = (index: number) => {
    return () => {
      const layer = form.getValues(keyItem);
      form.setValue(`folders.${index}.layers`, [
        layer,
        ...(folders[index]?.layers ?? []),
      ]);
      const oldLayers = form.getValues(props.id) ?? [];
      form.setValue(
        props.id,
        oldLayers.filter((_: unknown, index: number) => props.index !== index)
      );
      setOpen(false);
    };
  };

  const foldersMove: ItemType[] = folders.map(
    (f: any, i: any): ItemType => ({
      key: `copy-to-folder-${i}`,
      label: `Mover camada para a pasta "${f.title}"`,
      onClick: copyToFolder(i),
    })
  );

  const panTo: ItemType[] = makePanTo(data, props.id, form) ?? [];

  const itemProperties: ItemType[] = makeItemTable(data, props, form);

  const properties = props?.options?.itemProperties?.component
    ? [
      {
        key: "open-properties",
        label: options?.itemProperties?.open
          ? "Fechar Propriedades"
          : "Abrir Propriedades"
      }
    ]
    : [];

  const { hasResourceRole } = useKc();

  const canEditStyle = EDITABLE_RULES.some(hasResourceRole)

  const hasZoomControl = !!props?.service?.zoomControl;

  const geoserverStyle = ["ows"].includes(props?.service?.type)
    ? [
      {
        key: "edit-style-service",
        label: "Estilo da camada",
        Icon: IoColorPaletteOutline
      },
      ...(canEditStyle
        ? [
          {
            key: "create-polygon-ows",
            label: "Criar geometria",
            Icon: () => <CreateFeatureMode {...props} />
          }
        ]
        : [])
    ]
    : [];

  // Camada 3D: cor sólida escolhida pelo usuário, sobrepõe o degradê por
  // altura padrão (útil pra diferenciar camadas sobrepostas, ex.: "hoje" x
  // "CA máximo", pra enxergar o potencial construtivo visualmente).
  const [showColorPicker, setShowColorPicker] = useState(false);
  const is3d = props?.service?.type === "3d";
  const threeDStyle = is3d
    ? [
      {
        key: "edit-3d-color",
        label: "Cor da camada",
        Icon: IoColorPaletteOutline,
        onClick: () => setShowColorPicker((v) => !v)
      }
    ]
    : [];

  const { loadConfig } = useLoadTimeline();

  const itemsDimensions = get(data, "Dimension", false)
    ? [
      {
        key: "open-timeline-service",
        label: "Abrir linha do tempo",
        Icon: FaRegClock,
        onClick: () => {
          loadConfig(data);
        }
      }
    ]
    : [];

  const simmActions =
    props?.service.type === "drawer-ge-wfs"
      ? [
        {
          key: "create-polygon",
          label:
            "Criar " +
            GeomNames[
              (data?.geomType as keyof typeof GeomNames) ?? "POLYGON"
            ].toLowerCase(),
          Icon: BiPencil
        },
        {
          key: "locate-features",
          label: "Mover para extensão da camada",
          Icon: MoveDiagonal
        }
      ]
      : [];

  const filterValue = form.watch("filter-layers-painel");
  const hiddenFiltered = form.watch("filter-hidden-layers-painel");

  const isFiltered =
    filterValue &&
    title &&
    title.toLowerCase().includes(filterValue.toLowerCase());

  const isEditing = Boolean(serviceId && themeId && themeId === serviceId);

  if (hiddenFiltered && !isFiltered) return null;

  if (isError || isLoading) return null;

  const items = [
    // ...properties,
    ...geoserverStyle,
    ...threeDStyle,
    ...simmActions,
    ...panTo,
    // ...foldersMove,
    ...itemProperties,
    {
      key: "identify",
      label:
        (!props.options.identify ? "Habilitar" : "Desabilitar") +
        " identificação de feição",
      className: props.options.identify
        ? "bg-Primary-100 hover:bg-Primary-600 hover:text-Primary-50"
        : "",
      Icon: BiInfoCircle,
    },
    {
      key: "edit-service",
      label: "Exibir serviço",
      Icon: GrConfigure,
    },
    ...itemsDimensions,
    {
      key: "remove-layer",
      label: "Excluir camada",
      Icon: BiTrash,
    },
  ];

  return (
    <div className="mb-2 rounded-md bg-Neutral-25 hover:bg-Primary-50">
      <div
        className={cn(
          "flex h-[50px] w-full items-center justify-between gap-2 p-2",
          isFiltered || isEditing ? "bg-[#475569] text-white shadow-sm" : ""
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <TooltipIf
            bool={hiddenFiltered}
            title="Não é possivel arrastar pois a função ocultar camadas filtradas está habilitada"
          >
            <div
              className="shrink-0 cursor-move"
              {...props.dragHandleProps} // APENAS aqui
            >
              <PiDotsSixVerticalBold size={18} />
            </div>
          </TooltipIf>
          {props.visibility && (
            <TooltipIf
              bool={travado}
              title={
                travadoNo2D
                  ? "Disponível no 3D"
                  : "Disponível com o relevo MDT ou 2D (Sem Relevo)"
              }
            >
              <div
                className={cn(
                  "shrink-0 p-1",
                  travado ? "cursor-not-allowed opacity-40" : "cursor-pointer"
                )}
                role="button"
                aria-disabled={travado}
                onClick={toggleVisible}
              >
                <Render
                  {...{
                    ...options,
                    // Travada: olho fechado, mesmo que esteja guardada como ligada para o 3D.
                    visible: options?.visible && !travado,
                    component: props.visibility
                  }}
                />
              </div>
            </TooltipIf>
          )}
          {hasZoomControl && (
            <Tooltip title="Camada com controle de escala">
              <AlertTriangle className="shrink-0 text-yellow-500" size={16} />
            </Tooltip>
          )}
          <Tooltip title={title}>
            <p className="truncate">{shortTitle}</p>
          </Tooltip>
        </div>
        {/* <Dropdown
          trigger={["click"]}
          menu={{
            items,
            onClick: (e) => actions?.[e.key as keyof typeof actions]?.()
          }}
          open={open}
          onOpenChange={setOpen}
        > */}
        <div
          className="shrink-0 rounded bg-Primary-50 p-2"
          role="button"
          onClick={actions["open-properties"]}
          style={{ pointerEvents: 'auto' }}
        >
          <FaList />
        </div>
        {/* </Dropdown> */}
      </div>
      <section>
        {options?.itemProperties?.open && (
          <>
            <div className="flex w-full flex-col items-center gap-4 px-4 text-lg">
              <Render
                {...{
                  ...props,
                  record: data,
                  id: props.id + "." + props.index,
                  component: options?.itemProperties?.component,
                }}
              />
              {options?.actions && (
                <div className="flex w-full items-center justify-start gap-4">
                  <ItemActionsManager items={items} actions={actions} />
                </div>
              )}
              {is3d && showColorPicker && (
                <div className="flex w-full flex-col items-center gap-2 pb-2">
                  <ColorPicker
                    color={options?.customColor ?? "#f97316"}
                    onChange={(hex: string) =>
                      form.setValue(keyItem + ".options.customColor", hex)
                    }
                  />
                  {options?.customColor && (
                    <button
                      type="button"
                      className="text-xs text-Primary-600 underline"
                      onClick={() =>
                        form.setValue(keyItem + ".options.customColor", undefined)
                      }
                    >
                      Voltar pro degradê por altura (padrão)
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function ItemActionsManager({ items, actions }) {
  return (
    <>
      {items.map((action: any) => (
        <Tooltip title={action.label} placement="top">
          <div
            className={cn("cursor-pointer rounded-md p-2", action?.className)}
            onClick={action?.onClick ?? actions?.[action.key]}
          >
            <action.Icon size={18} />
          </div>
        </Tooltip>
      ))}
    </>
  );
}

export function FolderItemAnotacoes(props: any) {
  const form = useFormContext();
  const keyItem = props.id + "." + props.index;

  const toggleVisible = () => {
    const key = keyItem + ".options";
    const item = form.getValues(key);
    form.setValue(key, {
      ...item,
      visible: !item.visible,
    });
  };

  const { options } = props;

  const { data, isError, isLoading } = useLayer(props?.service);

  const title: string = props?.service.name;
  const { isCesium } = useMapType();
  const shortTitle = encurtarTitulo(title, isCesium);
  const { toggle, setId } = useAddLayerModal();

  const openServiceModal = () => {
    setId(keyItem);
    toggle();
  };

  const actions = {
    "edit-service": openServiceModal,
    "remove-layer": () => {
      const items = form
        .getValues(props.id)
        .filter((_: any, i: any) => i != props.index);
      form.setValue(props.id, items);
    },
  };

  const folders = form.watch("folders");
  const [open, setOpen] = useState(false);

  const copyToFolder = (index: number) => {
    return () => {
      const layer = form.getValues(keyItem);
      form.setValue(`folders.${index}.layers`, [
        layer,
        ...(folders[index]?.layers ?? []),
      ]);
      const oldLayers = form.getValues(props.id) ?? [];
      form.setValue(
        props.id,
        oldLayers.filter((_: unknown, index: number) => props.index !== index)
      );
      setOpen(false);
    };
  };

  const foldersMove: ItemType[] = folders.map(
    (f: any, i: any): ItemType => ({
      key: `copy-to-folder-${i}`,
      label: `Mover camada para a pasta "${f.title}"`,
      onClick: copyToFolder(i),
    })
  );

  const panTo: ItemType[] = [
    {
      key: "move-to-extent",
      label: "Mover para extensão da camada",
    },
  ];
  const download: ItemType[] = [
    {
      key: "download-geojson",
      label: "Download GeoJSON",
    },
  ];

  const filterValue = form.watch("filter-layers-painel");
  const hiddenFiltered = form.watch("filter-hidden-layers-painel");

  const isFiltered =
    filterValue &&
    title &&
    title.toLowerCase().includes(filterValue.toLowerCase());
  const [isEditing, setIsEditing] = useState(false);

  const toggleEdit = (bool = isEditing) => {
    if (typeof bool === "boolean") {
      return setIsEditing(bool);
    }
    setIsEditing(!isEditing);
  };

  if ((hiddenFiltered && !isFiltered) || !data?.length || isError || isLoading)
    return null;

  return (
    <div className="mb-2 rounded-md bg-Neutral-25 hover:bg-Primary-50">
      <div
        className={cn(
          "flex h-[50px] w-full items-center justify-between gap-2 p-2",
          isFiltered ? "bg-Primary-50" : ""
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <TooltipIf
            bool={hiddenFiltered}
            title="Não é possivel arrastar pois a função ocultar camadas filtradas está habilitada"
          >
            {/* Ícone de drag - será funcional através do Draggable wrapper */}
            <div className="shrink-0 cursor-move"
              {...props.dragHandleProps}
            >
              <PiDotsSixVerticalBold size={18} />
            </div>
          </TooltipIf>
          {props.visibility && (
            <div
              className="shrink-0 cursor-pointer p-1"
              role="button"
              onClick={toggleVisible}
            >
              <Render {...{ ...options, component: props.visibility }} />
            </div>
          )}
          <Tooltip title={title}>
            {isEditing ? (
              <>
                <Input
                  type="text"
                  className="w-full"
                  {...form.register(`${props.id}.${props.index}.service.name`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") toggleEdit(false);
                  }}
                  autoFocus
                  onBlur={toggleEdit as any}
                />
              </>
            ) : (
              <p onClick={() => toggleEdit(true)} className="truncate">{shortTitle}</p>
            )}
          </Tooltip>
        </div>
        <Dropdown
          menu={{
            items: [
              // ...panTo,
              // ...download,
              ...foldersMove,
              {
                key: "edit-service",
                label: "Exibir serviço",
              },
              {
                key: "remove-layer",
                label: "Excluir camada",
              },
            ],
            onClick: (e) => actions?.[e.key as keyof typeof actions]?.(),
          }}
          open={open}
          onOpenChange={setOpen}
        >
          <div className="shrink-0 rounded bg-Primary-50 p-2" role="button">
            <FaList />
          </div>
        </Dropdown>
      </div>
      <section>
        {options?.itemProperties?.open && (
          <>
            <div className="flex w-full flex-col items-center gap-4 px-4 text-lg">
              <Render
                {...{
                  ...props,
                  record: data,
                  id: props.id + "." + props.index,
                  component: options?.itemProperties?.component,
                }}
              />
              {options?.actions && (
                <div className="flex w-full items-center justify-start gap-4">
                  {options.actions.map((action: any) => (
                    <Render
                      {...{ ...props, record: data, component: action }}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
