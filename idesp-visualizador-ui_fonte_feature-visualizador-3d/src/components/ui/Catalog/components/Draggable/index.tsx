"use client";
import Draggable from "react-draggable";

export const DraggableCustom = ({
  disabled,
  bounds,
  draggleRef,
  onStart,
  isBackgroundColor,
}: any) => {
  // eslint-disable-next-line react/display-name
  return (modal: any) => (
    <Draggable
      disabled={disabled}
      bounds={bounds}
      nodeRef={draggleRef}
      onStart={(event, uiData) => onStart(event, uiData)}
    >
      <div
        style={isBackgroundColor ? { backgroundColor: "transparent" } : {}}
        ref={draggleRef}
      >
        {modal}
      </div>
    </Draggable>
  );
};
