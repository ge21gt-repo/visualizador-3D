import { type ClassValue, clsx } from "clsx";
import { Location } from "react-router-dom";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uriBuilderByLocation(
  uri: Location<any>,
  params: { [key: string]: string | null },
  newPath?: string,
) {
  const search = new URLSearchParams(uri.search);
  for (const key in params) {
    if (params[key] == null || params[key] === "" || params[key] === "null") {
      search.delete(key);
      continue;
    }
    search.set(key, (params as any)[key]);
  }
  return `${newPath ?? uri.pathname}?${search.toString()}`;
}

export function uriBuilder(
  uri: string,
  params: { [key: string]: string | null },
) {
  if (!uri) return "";
  const url = new URL(uri);

  const query = new URLSearchParams(url.search);

  Object.entries(params).forEach(([key, value]) => {
    query.delete(key);
    if (value != null) query.set(key, value);
  });

  url.search = query.toString();
  return url.toString();
}

export async function promiseAllSettled<T>(
  ...promises: Promise<T>[]
): Promise<PromiseSettledResult<T>[]> {
  return (await Promise.allSettled(promises)).map(
    (promise: any) => promise.value,
  ) as PromiseSettledResult<T>[];
}

export function getGeom(geom: GeoJSON.Geometry): string {
  console.log(geom);
  if (geom.type === "Point") {
    return geom.coordinates.join(" ");
  }

  if (geom.type === "LineString") {
    return geom.coordinates.map((coord) => coord.join(" ")).join(", ");
  }

  if (geom.type === "MultiLineString") {
    return `(${geom.coordinates.map((coord) => coord.map((c) => c.join(" ")).join(", ")).join(" ")})`;
  }

  if (geom.type === "Polygon") {
    return `(${geom.coordinates.map((coord) => coord.map((c) => c.join(" ")).join(", ")).join(" ")})`;
  }

  return "";
}
