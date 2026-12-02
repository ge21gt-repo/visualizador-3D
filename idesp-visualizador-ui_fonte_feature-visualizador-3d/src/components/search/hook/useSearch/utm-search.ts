
// input 23°32'39s46°38'20w

import { latLngTrust } from "./latlng-search";
import { createGeoJson, createLatLngPoint, searchAcion } from "./util";
import proj4 from 'proj4';

const WGS84 = 'EPSG:4326';
const SIRGAS2000 = '+proj=utm +zone=23 +south +datum=WGS84 +units=m +no_defs';

function utmToDecimal(easting: number, northing: number, zone: string, datum = WGS84) {
    const hemisphere = zone.slice(-1) === 'S' ? 'south' : 'north';
    const zoneNumber = parseInt(zone.slice(0, -1));

    const utmProjection = `+proj=utm +zone=${zoneNumber} +${hemisphere} +datum=WGS84 +units=m +no_defs`;

    const [longitude, latitude] = proj4(utmProjection, datum, [easting, northing]);

    return { latitude, longitude };
}

export function assemblyUTM({
    x, y, proj

}: Record<string, string>) {
    return `${x} ${y} ${proj}`;
}

function parseUTM(search: string) {
    const [x, y, proj] = search.split(' ');
    const { latitude, longitude } = utmToDecimal(Number(x), Number(y), proj);

    return [
        latitude, longitude,
        search
    ];
}

export function getUTM(search: string) {
    try {
        const [lat, lng, displayName] = parseUTM(search) as number[];
        
        const isTrust = latLngTrust(lat, lng)
        
        return searchAcion(isTrust, () => [
            createGeoJson(displayName as unknown as string, createLatLngPoint([lat, lng]))
        ])
    } catch (error) {
        return searchAcion(false, () => []);
    }
}