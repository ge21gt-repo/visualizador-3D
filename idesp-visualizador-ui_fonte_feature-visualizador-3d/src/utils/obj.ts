export function obterParametrosDeURL(urlStr: string): Record<string, any> {
  const url = new URL(urlStr);
  const parametros = new URLSearchParams(url.search);
  const parametrosObj = {} as any;

  parametros.forEach((valor, chave) => {
    parametrosObj[chave.toLowerCase()] = valor;
  });

  return parametrosObj;
}

export const reorder = (list: [], startIndex: number, endIndex: number) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);

  return result;
};

export function getGeomLeaflet(geom: any): any {
  if (geom.type.includes("Multi")) {
    const coordinates = geom?.coordinates?.map?.((coord: any) => getGeomLeaflet({ ...geom, type: geom.type.replace("Multi", ""), coordinates: coord }));

    if (coordinates.length === 1) {
      return coordinates[0];
    }
    return coordinates;
  }

  if (geom.type === "Point") {
    return [geom.coordinates[1], geom.coordinates[0]];
  }

  if (geom.type === "LineString") {
    geom.coordinates = geom.coordinates.map((coord: any) => [coord[1], coord[0]]);
  }

  if (geom.type === "Polygon") {
    return geom.coordinates.map((coord: any) =>
      coord.map((c: any) => [c[1], c[0]]),
    );
  }

  return geom.coordinates;
}
