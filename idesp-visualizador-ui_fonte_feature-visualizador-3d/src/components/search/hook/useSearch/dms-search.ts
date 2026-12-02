// input 23°32'39s46°38'20w

import { latLngTrust } from "./latlng-search";
import { createGeoJson, createLatLngPoint, searchAcion } from "./util";

function dmsToDecimal(
  degrees: number,
  minutes: number,
  seconds: number,
  direction: string,
) {
  const dd = degrees + minutes / 60 + seconds / (60 * 60);

  if (direction.toUpperCase() === "S" || direction.toUpperCase() === "W")
    return dd * -1;

  return dd;
}

export function assemblyDms({
  latDegrees,
  latMinutes,
  latSeconds,
  longDegrees,
  longMinutes,
  longSeconds,
  latDirection,
  longDirection,
}: Record<string, string>) {
  return `${latDegrees}°${latMinutes}'${latSeconds}"${latDirection} ${longDegrees}°${longMinutes}'${longSeconds}"${longDirection}`;
}

function parseDms(search: string) {
  // Regex atualizada para aceitar N, S, L, O (em vez de N, S, E, W)
  const regexr = /(\d{1,3})°(\d{1,2})'(\d{1,2}(?:\.\d+)?)"([nslol])/i;

  // Divide a string usando "N", "S", "L" ou "O" como delimitador
  const [dmsLat, ns, dmsLng, lw] = search.split(/"([nslol])/i);

  // Verifica se os formatos de latitude e longitude são válidos
  if (!regexr.test(`${dmsLat}"${ns}`) || !regexr.test(`${dmsLng}"${lw}`))
    return [NaN, NaN, search];

  // Extrai graus, minutos e segundos da latitude
  const [, latDegrees, latMinutes, latSeconds] = (dmsLat + '"' + ns).match(
    regexr,
  )!;

  // Extrai graus, minutos e segundos da longitude
  const [, lngDegrees, lngMinutes, lngSeconds] = (dmsLng + '"' + lw).match(
    regexr,
  )!;

  // Converte DMS para decimal
  const lat = dmsToDecimal(
      Number(latDegrees),
      Number(latMinutes),
      Number(latSeconds),
      ns,
    ),
    lng = dmsToDecimal(
      Number(lngDegrees),
      Number(lngMinutes),
      Number(lngSeconds),
      lw === "O" ? "W" : "L" === "L" ? "E" : lw, // Mapeia O→W e L→E para compatibilidade
    );

  return [
    lat,
    lng,
    `${dmsLat}"${ns.toUpperCase()} ${dmsLng}"${lw.toUpperCase()}`,
  ];
}

export function getDms(search: string) {
  try {
    const [lat, lng, displayName] = parseDms(search) as number[];
    const isTrust = latLngTrust(lat, lng);
    return searchAcion(isTrust, () => [
      createGeoJson(
        displayName as unknown as string,
        createLatLngPoint([lat, lng]),
      ),
    ]);
  } catch (error) {
    return searchAcion(false, () => []);
  }
}
