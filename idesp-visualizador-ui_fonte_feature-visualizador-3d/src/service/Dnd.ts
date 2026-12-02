import { DropResult } from "react-beautiful-dnd";
import { ArrayUtil } from "./array";

const DRAPPABLE_ID_ROOT = "DRAPPABLE_ID_ROOT";

export class DndService {
  groups;
  handleState;

  constructor({
    groups,
    handleState,
  }: {
    groups: Array<any>;
    handleState?: React.Dispatch<React.SetStateAction<Array<any>>>;
  }) {
    this.groups = groups;
    this.handleState = handleState;
  }
  onDragEnd = ({ source, destination, ...rest }: DropResult) => {
    if (this.isOtherGroup(destination?.droppableId!, source.droppableId))
      return this.switchGroup({ destination, source, ...rest });

    if (this.isRootGroup(source.droppableId))
      return this.reorderRoot({ destination, source, ...rest });

    return this.reorder({ destination, source, ...rest });
  };
  getGroupIndex(id?: string) {
    if (!id) throw new Error("Não possui um destino");
    return this.groups.findIndex((e) => e.groupId === id);
  }
  isRootGroup(sourceId: string) {
    return sourceId === DRAPPABLE_ID_ROOT;
  }
  isOtherGroup(destinationId: string, sourceId: string) {
    return !!destinationId && destinationId !== sourceId;
  }
  reorderRoot({ source, destination }: DropResult) {
    const noDraggable = this.groups.filter((e) => !e?.draggable);
    const draggable = this.groups.filter((e) => e?.draggable);

    const newOrigemItems = ArrayUtil.reorder<string>({
      list: [...draggable],
      origem: source.index,
      destino: destination?.index!,
    });

    return [...noDraggable, ...newOrigemItems];
  }
  reorder({ source, destination }: DropResult) {
    const groupOrigemIndex: number = this.getGroupIndex(source.droppableId);
    const newOrigemItems = ArrayUtil.reorder<string>({
      list: [...this.groups[groupOrigemIndex].layers],
      origem: source.index,
      destino: destination?.index!,
    });
    const newOrigemGroup: any = {
      ...this.groups[groupOrigemIndex],
      layers: newOrigemItems,
    };
    const reordenedGroup = ArrayUtil.replace<any>({
      list: [...this.groups],
      item: newOrigemGroup,
      destino: groupOrigemIndex,
    });
    return reordenedGroup;
  }
  switchGroup({ source, destination }: DropResult) {
    const groupOrigemIndex: number = this.getGroupIndex(source.droppableId);
    const groupDestinoIndex: number = this.getGroupIndex(
      destination?.droppableId
    );
    const item = JSON.parse(
      JSON.stringify(this.groups[groupOrigemIndex].layers[source.index])
    );
    const newOrigemItems = ArrayUtil.remove<string>({
      list: [...this.groups[groupOrigemIndex].layers],
      local: source.index,
    });
    const newOrigemGroup: any = {
      ...this.groups[groupOrigemIndex],
      layers: newOrigemItems,
    };
    const replacedGroup = ArrayUtil.replace<any>({
      list: [...this.groups],
      item: newOrigemGroup,
      destino: groupOrigemIndex,
    });
    const newDestinoItems = ArrayUtil.addToIndex<string>({
      list: [...replacedGroup[groupDestinoIndex].layers],
      item,
      destino: destination?.index!,
    });
    const newDestinoGroup: any = {
      ...replacedGroup[groupDestinoIndex],
      layers: newDestinoItems,
    };
    const newReplacedGroup = ArrayUtil.replace<any>({
      list: [...replacedGroup],
      item: newDestinoGroup,
      destino: groupDestinoIndex,
    });
    return newReplacedGroup;
  }
  addInGroup({ source, groupId }: { source: any; groupId: string }) {
    const groupDestinoIndex: number = this.getGroupIndex(groupId);
    const newDestinoItems = ArrayUtil.addToIndex<string>({
      list: [...this.groups[groupDestinoIndex].layers],
      item: source,
      destino: this.groups[groupDestinoIndex].layers.length,
    });
    const newDestinoGroup: any = {
      ...this.groups[groupDestinoIndex],
      layers: newDestinoItems,
    };
    const newReplacedGroup = ArrayUtil.replace<any>({
      list: [...this.groups],
      item: newDestinoGroup,
      destino: groupDestinoIndex,
    });
    return newReplacedGroup;
  }
  addGroup(newGroup: any) {
    return [...this.groups, newGroup];
  }
}
