import { PropsWithChildren } from "react";
import {
  Droppable as DroppableCP,
  DroppableProps,
  Draggable as DraggableCP,
  DraggableProps,
  DragDropContext,
  DragDropContextProps,
} from "react-beautiful-dnd";
import { cn } from "../../../utils/cn";
import React from "react";

export function Drappable({
  droppableId,
  children,
  className,
  onDragEnd,
  ...droppableProps
}: Omit<DroppableProps, "children"> &
  PropsWithChildren & { className?: string } & Partial<DragDropContextProps>) {

  if (onDragEnd) {
    return (
      <DragDropContext onDragEnd={onDragEnd}>
        <DroppableCP droppableId={droppableId!} {...droppableProps}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(className)}
            >
              {children}
              {provided.placeholder}
            </div>
          )}
        </DroppableCP>
      </DragDropContext>
    );
  }

  return (
    <DroppableCP droppableId={droppableId!} {...droppableProps}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={cn(className)}
        >
          {children}
          {provided.placeholder}
        </div>
      )}
    </DroppableCP>
  );
}

export function Draggable({
  draggableId,
  index,
  children,
  ...draggableProps
}: Omit<DraggableProps, "children"> & PropsWithChildren) {
 
  return (
    <DraggableCP draggableId={draggableId} index={index} {...draggableProps}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          // NÃO coloque dragHandleProps aqui
        >
          {React.cloneElement(children as React.ReactElement, {
            dragHandleProps: provided.dragHandleProps
          })}
        </div>
      )}
    </DraggableCP>
  );
}