import { useFormContext } from "react-hook-form";
import { Input } from "../ui/input";
import debounce from "debounce";
import { useCoordinateActions } from "../../store/coordinateStore";
import { useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { STREET_SEARCH_FOCUS } from "./hook/useSearch";

export function InlineInput({ actions }: { actions?: React.ReactNode }) {
  const form = useFormContext();
  const { setFocus } = useCoordinateActions();
  const input = form.register("search");

  return (
    <div className="flex w-96 rounded-lg bg-background">
      <div className="w-full">
        <Input
          className="w-full border-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          type="text"
          onFocus={() => setFocus(true)}
          {...input}
          onChange={debounce((e) => {
            input.onChange(e);
          }, 500)}
          placeholder="Pesquise por endereços ou coordenadas"
        />
      </div>
      <div className="flex items-center justify-center gap-4 px-2">
        {actions}
      </div>
    </div>
  );
}

export function InlineInputGoogle() {
  const parent = useFormContext();
  const [selectedPlace, setSelectedPlace] =
    useState<google.maps.places.PlaceResult | null>(null);

  const [placeAutocomplete, setPlaceAutocomplete] =
    useState<google.maps.places.Autocomplete | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const places = useMapsLibrary("places");

  useEffect(() => {
    if (!places || !inputRef.current) return;

    const options = {
      fields: ["geometry", "name", "formatted_address"]
    };

    setPlaceAutocomplete(new places.Autocomplete(inputRef.current, options));
  }, [places]);

  useEffect(() => {
    if (!placeAutocomplete) return;

    placeAutocomplete.addListener("place_changed", () => {
      setSelectedPlace(placeAutocomplete.getPlace());
    });
  }, [placeAutocomplete]);

  useEffect(() => {
    if (selectedPlace && selectedPlace.geometry) {
      const locationLat = selectedPlace.geometry?.location?.lat();
      const locationLng = selectedPlace.geometry?.location?.lng();
      const viewportNorthEastLat = selectedPlace.geometry?.viewport
        ?.getNorthEast()
        .lat();
      const viewportNorthEastLng = selectedPlace.geometry?.viewport
        ?.getNorthEast()
        .lng();
      const viewportSouthWestLat = selectedPlace.geometry?.viewport
        ?.getSouthWest()
        .lat();
      const viewportSouthWestLng = selectedPlace.geometry?.viewport
        ?.getSouthWest()
        .lng();

      // Nem todo resultado do Google traz `viewport` (endereço exato costuma
      // vir só com o ponto). Sem isso o bbox sairia com `undefined` e a câmera
      // não teria pra onde ir — então caímos num quadrado de ~110m em volta do
      // ponto, que é um enquadramento razoável pra um endereço.
      const MARGEM = 0.0005;
      const south = viewportSouthWestLat ?? (locationLat ?? 0) - MARGEM;
      const north = viewportNorthEastLat ?? (locationLat ?? 0) + MARGEM;
      const west = viewportSouthWestLng ?? (locationLng ?? 0) - MARGEM;
      const east = viewportNorthEastLng ?? (locationLng ?? 0) + MARGEM;

      const bbox = [south, north, west, east];

      parent.setValue(STREET_SEARCH_FOCUS, {
        display_name: selectedPlace.name,
        boundingbox: bbox,
        geojson: {
          type: "Point",
          coordinates: [locationLng, locationLat]
        }
      });

      // STREET_SEARCH_FOCUS sozinho só move o mapa 2D: quem o consome é
      // Map/street-search, que usa useMap() do react-leaflet e não existe no
      // modo Cesium. "map-extent" é o campo que os DOIS modos observam
      // (useCesium/handleBbox em leaflet.tsx) — é o mesmo que o setTarget da
      // busca por Nominatim já setava, e a razão de aquela funcionar em 3D e
      // esta não. Mesma causa raiz do bug já corrigido na busca por coordenadas.
      parent.setValue("map-extent", [
        [north, east],
        [south, west]
      ]);

      setSelectedPlace(null);
    }
  }, [parent, selectedPlace]);

  return (
    <div className="flex w-96 rounded-lg bg-background">
      <div className="w-full">
        <Input
          className="w-full border-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          type="text"
          ref={inputRef}
          placeholder="PESQUISE por endereços"
        />
      </div>
    </div>
  );
}
