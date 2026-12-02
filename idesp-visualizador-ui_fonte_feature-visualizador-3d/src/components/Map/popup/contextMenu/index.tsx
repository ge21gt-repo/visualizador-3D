import { LatLng } from "leaflet";
import { useRef, useState } from "react";
import { Popup, useMap, useMapEvent } from "react-leaflet";
import { Button } from "../../../ui/button";
import { useFormContext } from "react-hook-form";
import "./style.css";
import { Tooltip } from "antd";

export function ContextMenu() {
  const form = useFormContext();
  const map = useMap();
  const [latLng, set] = useState<LatLng>();
  const ref = useRef<any>();

  useMapEvent("contextmenu", (map) => {
    map.originalEvent.preventDefault();
    set(map.latlng);
  });

  if (!latLng) return null;

  const saveBounds = () => {
    const north = map.getBounds().getNorthEast();
    const south = map.getBounds().getSouthWest();
    form.setValue("map-extent", [
      [north.lat, north.lng],
      [south.lat, south.lng]
    ]);
    ref.current?.close?.();
  };

  const coords = `Lat: ${latLng.lat.toFixed(4)} Long: ${latLng.lng.toFixed(4)}`;

  const copyCoord = async () => {
    await navigator.clipboard.writeText(coords);
  };

  return (
    <Popup
      closeOnClick
      closeOnEscapeKey
      closeButton={false}
      position={latLng}
      ref={ref}
      className="overflow-hidden p-0 m-0"
    >
      <div className="flex flex-col p-2 gap-1">
        <Tooltip title="Copiar..." placement="right">
          <Button variant="ghost" onClick={copyCoord}>
            <p>{coords}</p>
          </Button>
        </Tooltip>
        <Button variant="ghost" onClick={saveBounds}>
          Salvar bounds
        </Button>
      </div>
    </Popup>
  );
}
