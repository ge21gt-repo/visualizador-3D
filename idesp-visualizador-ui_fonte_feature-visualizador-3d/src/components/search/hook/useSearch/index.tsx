/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { getLatLng } from "./latlng-search";
import { getNominatimSearch } from "./nominatim-search";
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
    enabled: !!search
  });

  return query;
}

export const STREET_SEARCH_FOCUS = "street-search-focus";
export const STREET_SEARCH_FOCUS_HISTORY = "street-search-focus-history";
