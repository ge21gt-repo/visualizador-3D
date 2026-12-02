import { useQuery } from "@tanstack/react-query";
import { httpClient } from "../../../service/api";

export function useSearchCoordinates(lat: string, long: string) {
  const query = useQuery({
    queryKey: ["search-lat-long", lat, long],
    queryFn: async () => {
      return (
        await httpClient.get(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${long}&state=São+Paulo&countrycodes=BR&accept-language=pt-BR&format=jsonv2`,
        )
      ).data;
    },
    enabled: !!lat && !!long,
    refetchOnWindowFocus: false,
  });

  return query;
}

export const COORDINATES_SEARCH = "coordinates-search";
