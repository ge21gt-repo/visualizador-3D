import { searchAcion } from "./util";
import { httpClient } from "../../../../service/api";

export function getNominatimSearch(search: string) {
    return searchAcion(
      true,
      async () =>
        (
          await httpClient.get(
            `https://nominatim.openstreetmap.org/search.php?street=${search}&state=São+Paulo&countrycodes=BR&accept-language=pt-BR&format=jsonv2&polygon_geojson=1`
          )
        ).data
    );
  }