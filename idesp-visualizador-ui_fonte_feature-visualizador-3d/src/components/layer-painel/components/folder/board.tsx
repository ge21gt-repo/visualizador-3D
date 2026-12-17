import { useFormContext } from "react-hook-form";
import { Catalog } from "../../../ui/Catalog";
import { Folder } from "./folder";
import { reorder } from "../../../../utils/obj";
import { DragDropContext, Droppable, OnDragEndResponder } from "react-beautiful-dnd";
import { useState } from "react";
import { useMapType } from "../../../Map/leaflet";

type folderType = {
  title: string;
  open: boolean;
  layers: any[];
  folder?: string;
};

const emptyFolder: folderType = {
  title: "Clique para editar o nome da pasta",
  open: true,
  layers: [],
  folder: "Folder"
};

export function FolderBoard({ folders = [] }: { folders: folderType[] }) {
  const form = useFormContext();
  const { isCesium } = useMapType();
  // No 3D (16/12, Renato), a pasta recém-criada já abre com o nome em edição e
  // a lista rola até ela. Guarda o índice dela até a pasta assumir a edição.
  const [pastaNova, setPastaNova] = useState<number | null>(null);

  const actions = {
    "add-folder": () => {
      const currentFolders = form.getValues("folders") ?? [];
      form.setValue("folders", [...currentFolders, emptyFolder]);
      if (isCesium) setPastaNova(currentFolders.length);
    },
    "open-catalog": () => {
      // a lógica do catálogo permanece a mesma
    }
  };
 
  const items = [
    {
      label: "Adicionar pasta",
      key: "add-folder"
    },
    {
      label: (
        <Catalog>
          <p>Abrir Catálogo</p>
        </Catalog>
      ),
      key: "open-catalog"
    }
  ];
  
  const handleAllDragEnd: OnDragEndResponder = (result) => {
    const { source, destination, type } = result;
    
    if (!destination) {
      return;
    }
    
    // Lógica para reordenar as PASTAS
    if (type === "FOLDERS") {
      const reorderedFolders = reorder(folders, source.index, destination.index);
      form.setValue("folders", reorderedFolders);
      return;
    } 
    
    // Lógica para reordenar as CAMADAS
    if (type === "LAYERS" && source.droppableId.includes('.layers') && destination.droppableId.includes('.layers')) {
      // Movendo camadas dentro da mesma pasta
      if (source.droppableId === destination.droppableId) {
        const layers = form.getValues(source.droppableId);
        const reorderedLayers = reorder(layers, source.index, destination.index);
        form.setValue(source.droppableId, reorderedLayers);
      } else {
        // Movendo camadas entre pastas diferentes
        const sourceLayers = form.getValues(source.droppableId) || [];
        const destinationLayers = form.getValues(destination.droppableId) || [];
        
        const [movedLayer] = sourceLayers.splice(source.index, 1);
        destinationLayers.splice(destination.index, 0, movedLayer);
        
        form.setValue(source.droppableId, sourceLayers);
        form.setValue(destination.droppableId, destinationLayers);
      }
    }
  };
 
  return (
    <DragDropContext onDragEnd={handleAllDragEnd}>
      <div className="bg-Primary-25 h-full p-1 rounded-md border-2 border-dashed hover:border-Primary-100">
        <div className="flex justify-between items-center p-2 mb-2">
          <h3 className="text-sm font-medium text-Primary-700">Pastas</h3>
          <button
            onClick={actions["add-folder"]}
            className="px-3 py-1 text-xs bg-Primary-100 text-Primary-700 rounded hover:bg-Primary-200"
          >
            + Adicionar Pasta
          </button>
        </div>

        <Droppable droppableId="folders" type="FOLDERS">
          {(provided) => (
            <div 
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="bg-Primary-25 w-full h-full overflow-auto flex flex-col gap-1"
            >
              {folders?.map((folder: folderType, index: number) => (
                <Folder
                  key={`folder-${index}`}
                  title={folder.title}
                  open={folder.open}
                  layers={folder.layers}
                  index={index}
                  editarAoCriar={pastaNova === index}
                  aoComecarEdicao={() => setPastaNova(null)}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    </DragDropContext>
  );
}