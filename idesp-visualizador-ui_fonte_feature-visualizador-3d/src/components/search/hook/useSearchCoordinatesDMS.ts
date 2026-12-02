import { useQuery } from "@tanstack/react-query";
import { httpClient } from "../../../service/api";

export function useSearchCoordinatesDMS(
  latDegrees: string,
  latMinutes: string,
  latSeconds: string,
  longDegrees: string,
  longMinutes: string,
  longSeconds: string,
  latDirection: "N" | "S",
  longDirection: "L" | "O",
) {
  const lat = convertDMSToDD(
    latDegrees,
    latMinutes,
    latSeconds,
    latDirection,
    longDirection,
  ).toString();

  const long = convertDMSToDD(
    longDegrees,
    longMinutes,
    longSeconds,
    latDirection,
    longDirection,
  ).toString();

  const query = useQuery({
    queryKey: ["search-lat-long-dms", lat, long],
    queryFn: async () => {
      return (
        await httpClient.get(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${long}&state=São+Paulo&countrycodes=BR&accept-language=pt-BR&format=jsonv2`,
        )
      ).data;
    },
    enabled:
      !!latDegrees &&
      !!latMinutes &&
      !!latSeconds &&
      !!longDegrees &&
      !!longMinutes &&
      !!longSeconds,
    refetchOnWindowFocus: false,
  });

  return query;
}

export function convertDMSToDD(
  degrees: string,
  minutes: string,
  seconds: string,
  latDirection: "N" | "S",
  longDirection: "L" | "O",
): number {
  let dd = Number(degrees) + Number(minutes) / 60 + Number(seconds) / 3600;

  if (latDirection === "S" || longDirection === "O") {
    dd = -dd;
  }

  return dd;
}
