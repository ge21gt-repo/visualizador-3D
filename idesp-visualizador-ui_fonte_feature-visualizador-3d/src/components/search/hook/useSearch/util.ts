/* eslint-disable @typescript-eslint/no-explicit-any */
import { point } from "@turf/turf";
import { Point } from "geojson";

export function createLatLngPoint(coordinates: number[]) {
    const newPoint= point(coordinates);
    newPoint.geometry.coordinates.reverse();
    return newPoint.geometry;
}
export function createGeoJson(displayName: string, geojson: Point) {
    return {
        place_id: NaN,
        licence: "Data © GE21 Layers",
        osm_type: "way",
        osm_id: null,
        lat: "",
        lon: "",
        category: "coordinate",
        type: "coordinate",
        place_rank: NaN,
        importance: NaN,
        addresstype: "coordinate",
        name: "",
        display_name: displayName,
        boundingbox: [
            geojson.coordinates[1],
            geojson.coordinates[1],
            geojson.coordinates[0],
            geojson.coordinates[0]
        ],
        geojson: geojson
    };
}
export function searchAcion(isTrust: boolean, getSearch: () => any) {
    return {
        isTrust,
        getSearch
    };
}