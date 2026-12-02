/* eslint-disable @typescript-eslint/no-explicit-any */
import { filter, fidFilter, sort } from './filter';
import { logical, comparison, literal, propertyName, valueReference, lower, upper, sortOrder, sortOperator, upperPropery } from './ogc';

export type returnTypeFilterBuilder = ReturnType<typeof filterBuilder>;

export default function filterBuilder({ filterNS = "ogc", wfsVersion = "1.1.0", serviceName = "wfs" }: any = {}) {
    // const getGeom = (geom: any) => processOGCGeometry(gmlV, geom);
    const getValue = (value: any) => {
        return literal(filterNS, value);
    };
    const propName = wfsVersion.indexOf("2.") === 0 ? valueReference : propertyName;
    return {
        sort: sort.bind(null, serviceName),
        filter: filter.bind(null, filterNS),
        fidFilter: fidFilter.bind(null, filterNS),
        and: logical.and.bind(null, filterNS),
        or: logical.or.bind(null, filterNS),
        not: logical.not.bind(null, filterNS),
        property: function (name: any) {
            return {
                equalTo: (value: any) => comparison.equal(filterNS, propName(filterNS, name), getValue(value)),
                greaterThen: (value: any) => comparison.greater(filterNS, propName(filterNS, name), getValue(value)),
                greaterThenOrEqualTo: (value: any) => comparison.greaterOrEqual(filterNS, propName(filterNS, name), getValue(value)),
                lessThen: (value: any) => comparison.less(filterNS, propName(filterNS, name), getValue(value)),
                lessThenOrEqualTo: (value: any) => comparison.lessOrEqual(filterNS, propName(filterNS, name), getValue(value)),
                notEqualTo: (value: any) => comparison.notEqual(filterNS, propName(filterNS, name), getValue(value)),
                between: ([value1, value2]: any) => comparison.between(filterNS, propName(filterNS, name), lower(filterNS, getValue(value1)), upper(filterNS, getValue(value2))),
                like: (value: any, options?: any) => comparison.like(filterNS, propName(filterNS, name), getValue(`*${value}*`), options),
                ilike: (value: any, options: any) => comparison.ilike(filterNS, propName(filterNS, name), getValue(`*${value}*`), options),
                isNull: () => comparison.isNull(filterNS, propName(filterNS, name)),
                sort: (direction: string) => sortOperator(serviceName, [
                    propertyName(filterNS, name),
                    sortOrder(serviceName, direction)
                ]),
                // intersects: (value: any) => spatial.intersects(filterNS, propName(filterNS, name), getGeom(value)),
                // within: (value: any) => spatial.within(filterNS, propName(filterNS, name), getGeom(value)),
                // dwithin: (geom: any, dist: any, units = "m") => spatial.dwithin(filterNS, propName(filterNS, name), getGeom(geom), distance(filterNS, dist, units)),
                // contains: (value: any) => spatial.contains(filterNS, propName(filterNS, name), getGeom(value))
                // TODO bbox equals, disjoint, touches, overlaps
            };
        }
    };
}
