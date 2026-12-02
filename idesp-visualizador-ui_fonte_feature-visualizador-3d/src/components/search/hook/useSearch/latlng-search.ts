import { createGeoJson, createLatLngPoint, searchAcion } from "./util";

function parseLatLng(latLng: string): [number, number, string, ...number[]] {
    const [lat, lng, ...rest] = latLng.split(",").map(Number);
    return [lat, lng, `${lat?.toFixed?.(4)}, ${lng?.toFixed?.(4)}`, ...rest];
}

export function assemblyLatLng(lat: number, lng: number) {
    return `${lat}, ${lng}`;
}

export function latLngTrust(lat: number, lng: number) {
    return (!isNaN(lat) && !isNaN(lng)) && (lat >= -90 && lat <= 90) && (lng >= -180 && lng <= 180);
}

export function getLatLng(search: string) {
    try {
        const [lat, lng, displayName, ...rest] = parseLatLng(search);
        const isTrust = !isNaN(lat) && !isNaN(lng) && rest.length === 0;

        return searchAcion(isTrust, () => [
            createGeoJson(displayName, createLatLngPoint([lat, lng]))
        ]);
    } catch (error) {
        return searchAcion(false, () => []);
    }
}