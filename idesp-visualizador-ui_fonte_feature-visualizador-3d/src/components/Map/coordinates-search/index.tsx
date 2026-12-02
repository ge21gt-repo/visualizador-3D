import { Marker, useMap } from "react-leaflet";
import { getGeomLeaflet } from "../../../utils/obj";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import L from "leaflet";
import { icon, shadow } from "../feature-group/geojson";

export function CoordinadesSearch() {
  const form = useFormContext();
  const map = useMap();
  const lat = form.watch("lat");
  const long = form.watch("long");

  useEffect(() => {
    if (lat && long) {
      const bounds = [
        [parseFloat(lat), parseFloat(long)], // Sudoeste
        [parseFloat(lat), parseFloat(long)], // Nordeste
      ];

      bounds &&
        map.flyToBounds(bounds as any, {
          animate: false,
          maxZoom: 20,
        });

      // "map.flyToBounds" só move a câmera do Leaflet 2D — no modo Cesium 3D
      // isso não tem efeito nenhum (mesmo bug já corrigido antes na busca por
      // endereço, ver setTarget em components/search/index.tsx). "map-extent"
      // é o campo que os dois modos observam de verdade (handleBbox no
      // leaflet.tsx) — setar aqui também faz a busca por coordenada funcionar
      // no modo 3D.
      form.setValue("map-extent", [
        [parseFloat(lat), parseFloat(long)],
        [parseFloat(lat), parseFloat(long)],
      ]);
    }
  }, [map, lat, long, form]);

  if (!lat || !long) return <></>;
  const point = lat &&
    long && {
      type: "Point",
      coordinates: [parseFloat(long), parseFloat(lat)],
    };

  return (
    <Marker
      icon={
        new L.Icon({
          shadowUrl: shadow,
          iconUrl: icon,
          iconSize: [25, 41],
          iconAnchor: [12.5, 41],
        })
      }
      position={getGeomLeaflet(point) as any}
    />
  );
}
