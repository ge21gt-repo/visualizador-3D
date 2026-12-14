/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { getLatLng } from "./latlng-search";
import { BUSCA_MIN_CARACTERES, getNominatimSearch } from "./nominatim-search";
import { getDms } from "./dms-search";
import { getUTM } from "./utm-search";

async function getSearch(search: string) {
  const utm = getUTM(search);
  if (utm.isTrust) return utm.getSearch();

  const latLng = getLatLng(search);
  if (latLng.isTrust) return latLng.getSearch();

  const dms = getDms(search);
  if (dms.isTrust) return dms.getSearch();

  const nominatim = getNominatimSearch(search);
  return await nominatim.getSearch();
}

export function useSearch(search: string) {
  const query = useQuery({
    queryKey: ["search-street", search],
    queryFn: async () => await getSearch(search),
    enabled: !!search && search.trim().length >= BUSCA_MIN_CARACTERES,
    staleTime: 5 * 60 * 1000,
    retry: 1
  });

  return query;
}

export const STREET_SEARCH_FOCUS = "street-search-focus";
export const STREET_SEARCH_FOCUS_HISTORY = "street-search-focus-history";
