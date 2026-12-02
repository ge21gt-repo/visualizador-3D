import { Marker, Polygon, Polyline, useMap } from "react-leaflet";
import { getGeomLeaflet } from "../../../utils/obj";
import { useEffect, useState } from "react";
import { STREET_SEARCH_FOCUS } from "../../search/hook/useSearch";
import { useFormContext } from "react-hook-form";
import L from "leaflet";
import { icon, shadow } from "../feature-group/geojson";
import { ReportPdfModal } from "../report-pdf";
import { useQueryVariables } from "../../../service/annotations/index.service";

const enabledContextPdf =
  import.meta.env.VITE_CONDEPHAAT_PDF ?? "blank-enviroment";

export function StreetSearch() {
  const form = useFormContext();
  const map = useMap();
  const target = form.watch(STREET_SEARCH_FOCUS);
  const [modalTarget, setModalTarget] = useState<any>(null);
  const contexto = useQueryVariables("contexto");

  useEffect(() => {
    if (target && target?.geojson) {
      const { boundingbox } = target;

      const bounds = [
        [parseFloat(boundingbox[0]), parseFloat(boundingbox[2])], // Sudoeste
        [parseFloat(boundingbox[1]), parseFloat(boundingbox[3])], // Nordeste
      ];

      map.flyToBounds(bounds as any, {
        animate: false,
        maxZoom: 13,
      });
    }
  }, [map, target]);

  if (!target) return <></>;

  const handleClick = () => {
    if (enabledContextPdf.includes(contexto)) {
      setModalTarget({ ...target });
    }
  };
  switch (target?.geojson?.type) {
    case "Point":
      return (
        <>
          <Marker
            icon={
              new L.Icon({
                shadowUrl: shadow,
                iconUrl: icon,
                iconSize: [25, 41],
                iconAnchor: [12, 41],
              })
            }
            position={getGeomLeaflet(target.geojson) as any}
            key={target.display_name}
            eventHandlers={{ click: handleClick }}
          />
          {modalTarget && (
            <ReportPdfModal
              target={modalTarget}
              open={!!modalTarget}
              onOpenChange={(open) => {
                if (!open) setModalTarget(null);
              }}
            />
          )}
        </>
      );
    case "LineString":
      return (
        <Polyline
          positions={getGeomLeaflet(target.geojson) as any}
          key={target.display_name}
        />
      );
    case "Polygon":
      return (
        <Polygon
          fill={true}
          positions={getGeomLeaflet(target.geojson) as any}
          key={target.display_name}
        />
      );
  }

  return <></>;
}
