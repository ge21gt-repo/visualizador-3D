import { LatLngExpression } from 'leaflet';
import cql from './cql';
const converters: any = {

};

export const getConverter = (from: any, to: any) => {
    return converters[from?.format ?? from]?.[to];
};

export const getCoordinates = (geometry: any): LatLngExpression[] => {    
    if(geometry?.coordinates[0].length > 1) return [geometry?.coordinates[0].map((c: any) => [c[1], c[0]])];    
    return [geometry?.coordinates[0][0].map((c: any) => [c[1], c[0]])];
};

export const canConvert = (from: any, to: any) => {
    return !!getConverter(from, to);
};

converters.cql = cql;

converters.logic = {
    cql: (filter: any) => {
        if (filter.logic) {
            const logic = filter.logic.toUpperCase();
            const convertFilter = (f: any) => {
                if (canConvert(f.format, 'cql')) {
                    return getConverter(f.format, 'cql')(f);
                }
                return null;
            };

            if (!filter.filters || filter.filters.length === 0) {
                return []; // TODO: check consistency
            } else if (filter.filters.length === 1) {
                if (logic === 'NOT') {
                    return `(${logic} (${convertFilter(filter.filters[0])}))`;
                }
                return convertFilter(filter.filters[0]);
            }
            return `((${filter.filters.map(convertFilter).join(`) ${logic} (`)}))`;
        }
        return null;
    },
    ogc: (filter: any, ...opts: any) => {
        if (filter.logic) {
            const capitalizeFirstLetter = (string: string) => string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
            const logic = capitalizeFirstLetter(filter.logic);
            const convertFilter = (f: any) => {
                if (canConvert(f.format, 'ogc')) {
                    return getConverter(f.format, 'ogc')(f, ...opts);
                }
                return null;
            };

            if (!filter.filters || filter.filters.length === 0) {
                return []; // TODO: check consistency
            } else if (filter.filters.length === 1) {
                if (logic === 'Not') {
                    return `<ogc:Not>${convertFilter(filter.filters[0])}</ogc:Not>`;
                }
                return convertFilter(filter.filters[0]);
            }


            const options = opts[0] ?? { filterNS: "ogc" };
            return `<${options?.filterNS}:${logic}>${filter.filters.map(convertFilter).join("")}</${options?.filterNS}:${logic}>`;

        }
        return null;
    }
};