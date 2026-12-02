import { Popup, useMap } from "react-leaflet";
import { useMapHook } from "../hook";
import { Button } from "antd";

export function ContextMenu() {
  const map = useMap();
  const { contextMenu } = useMapHook();

  const closeOnClick = () => {
    useMapHook.setState({ contextMenu: null });
  };

  if (!contextMenu) return null;

  return (
    <Popup
      position={contextMenu.latlng}
      eventHandlers={{ unload: closeOnClick }}
    >
      <div className="flex flex-col gap-2">
        <Button type="text">
          {contextMenu.latlng.lat.toFixed(6)},{" "}
          {contextMenu.latlng.lng.toFixed(6)}
        </Button>
        <Button
          type="text"
          onClick={() => map.flyTo(contextMenu.latlng, 18, { animate: false })}
        >
          Zoom para o local
        </Button>
      </div>
    </Popup>
  );
}
