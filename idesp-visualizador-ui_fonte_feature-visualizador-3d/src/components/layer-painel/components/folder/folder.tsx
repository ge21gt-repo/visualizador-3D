import { PiDotsSixVerticalBold } from "react-icons/pi";
import { Render } from "../../../../utils/render-components";
import { FaRegFolder, FaRegFolderOpen } from "react-icons/fa";
import { useFormContext } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { Input } from "../../../ui/input";
import {
  Draggable,
  Droppable,
} from "react-beautiful-dnd";
import { Dropdown } from "antd";
import { useAddLayerModal } from "../../../ui/dialog/triggers/add-layer";

type ActionKey = "add-layer" | "open-folder" | "edit-folder" | "remove-folder" | "disable-folder";

export function FolderItems({
  layers,
  id,
  open,
}: {
  layers: any;
  id: string;
  open: boolean;
}) {
  if (!open) {
    return (
      <div className="ms-3 h-0 border-s border-[#ddd] bg-white overflow-hidden" />
    );
  }

  return (
    <div className="ms-3 min-h-40 border-s border-[#ddd] bg-white">
        {layers?.map((l: any, index: number) => {
            const draggableId = `${id}.${index}`;
            const key = `${id}-item-${index}`;
            
            return (
                <Draggable
                    key={key}
                    draggableId={draggableId}
                    index={index}
                >
                    {(provided) => (
                        <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                        >
                            <Render
                                component={l.folderItem}
                                {...l}
                                index={index}
                                id={id}
                                dragHandleProps={provided.dragHandleProps} // Passando a alça para o item
                            />
                        </div>
                    )}
                </Draggable>
            );
        })}
    </div>
  );
}

export function Folder({
  title,
  open,
  layers,
  index,
  editarAoCriar = false,
  aoComecarEdicao
}: {
  title: string;
  open: boolean;
  layers: any[];
  index: number;
  editarAoCriar?: boolean;
  aoComecarEdicao?: () => void;
}) {
  const form = useFormContext();
  const id = "folders." + index;
  const cabecalhoRef = useRef<HTMLDivElement>(null);
  const [selecionarNome, setSelecionarNome] = useState(false);

  const toggleFolder = () => {
    const folder = form.getValues(id);
    form.setValue(id, {
      ...folder,
      open: !folder.open,
    });
  };

  const [isEditing, setIsEditing] = useState(false);

  const toggleEdit = (bool = isEditing) => {
    if (typeof bool === "boolean") {
      return setIsEditing(bool);
    }
    setIsEditing(!isEditing);
  };

  // Pasta recém-criada no 3D (FolderBoard): entra em edição do nome.
  useEffect(() => {
    if (!editarAoCriar) return;
    setIsEditing(true);
    setSelecionarNome(true);
    aoComecarEdicao?.();
  }, [editarAoCriar, aoComecarEdicao]);

  // Com o campo na tela: rola a lista até ele, põe o cursor e seleciona o texto
  // padrão ("Clique para editar o nome da pasta"), para a digitação substituí-lo.
  useEffect(() => {
    if (!isEditing || !selecionarNome) return;
    const campo = cabecalhoRef.current?.querySelector("input");
    if (!campo) return;
    campo.scrollIntoView({ block: "center", behavior: "smooth" });
    campo.focus({ preventScroll: true });
    campo.select();
    setSelecionarNome(false);
  }, [isEditing, selecionarNome]);

  const hasVisible = layers?.some?.((l: any) => l.options?.visible);

  const items = [
    ...(hasVisible
      ? [
          {
            label: "Desligar camadas",
            key: "disable-folder",
          },
        ]
      : []),
    {
      label: "Adicionar camada",
      key: "add-layer"
    },
    {
      label: "Excluir pasta",
      key: "remove-folder",
    },
  ];
  
  const { setId, toggle } = useAddLayerModal();

  const actions: Record<ActionKey, () => void> = {
    "add-layer": () => {
      setId(id);
      toggle();
    },
    "open-folder": toggleFolder,
    "edit-folder": toggleEdit,
    "disable-folder": () => {
      const f = form.getValues(`folders.${index}.layers`).map((item: any) => ({
        ...item,
        options: {
          ...item.options,
          visible: false,
        },
      }));
      form.setValue(`folders.${index}.layers`, f);
    },
    "remove-folder": () => {
      const f = form
        .getValues("folders")
        .filter((_: any, i: any) => i !== index);
      form.setValue("folders", f);
    },
  };

  const layersDroppableId = `${id}.layers`;

  return (
    <Draggable
      draggableId={`folder-${index}`}
      index={index}
    >
        {(provided) => (
            <div
                className="rounded-md bg-Neutral-25"
                ref={provided.innerRef}
                {...provided.draggableProps}
            >
                <div ref={cabecalhoRef} className="flex h-[50px] w-full items-center justify-between gap-2 rounded-t-md p-2 hover:bg-Primary-50">
                    <div
                        className="flex min-w-0 flex-1 items-center gap-2"
                    >
                        <div className="shrink-0 cursor-grab" {...provided.dragHandleProps}>
                            <PiDotsSixVerticalBold />
                        </div>

                        {isEditing ? (
                            <Input
                                type="text"
                                className="w-full"
                                {...form.register(id + ".title")}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") toggleEdit(false);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                                onBlur={() => toggleEdit(false)}
                            />
                        ) : (
                            <p className="truncate font-semibold text-Primary-700" onClick={() => toggleEdit(true)}>{title}</p>
                        )}
                    </div>
                    
                    <Dropdown
                        menu={{
                            items,
                            onClick: (e) => {
                                const action = actions[e.key as ActionKey];
                                if (action) {
                                    action();
                                }
                            },
                        }}
                    >
                        <div className="shrink-0 cursor-pointer p-2" onClick={toggleFolder}>
                            {open ? <FaRegFolderOpen /> : <FaRegFolder />}
                        </div>
                    </Dropdown>
                </div>
                <Droppable 
                  droppableId={layersDroppableId} 
                  type="LAYERS"
                >
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      <FolderItems 
                        layers={layers} 
                        id={layersDroppableId} 
                        open={open} 
                      />
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
            </div>
        )}
    </Draggable>
  );
}