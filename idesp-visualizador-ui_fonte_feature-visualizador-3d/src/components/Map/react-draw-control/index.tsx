import { FeatureGroup } from "react-leaflet";
import { EditControl } from "react-leaflet-draw";

export const ReactDraw = () => (
  <FeatureGroup>
    <EditControl
      position="topleft"
      draw={{
        rectangle: false,
        marker: false,
        circlemarker: false,
      }}
    />
  </FeatureGroup>
);
