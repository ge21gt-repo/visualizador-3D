/* eslint-disable @typescript-eslint/no-explicit-any */
import filterBuilder from '../FilterBuilder';
import fromObject from '../fromObject';
import { read } from '../CQL/parser';
import { isString } from 'lodash';

export const ogc = (cqlFilter: any, fOpts: any) => {
    const fb = filterBuilder(fOpts);
    const toFilter = fromObject(fb);
    if (isString(cqlFilter)) {
        return toFilter(read(cqlFilter));
    }
    return toFilter(read(cqlFilter.body));
};
export const cql = (ogcFilter: any) => {
    if (isString(ogcFilter)) {
        return ogcFilter;
    }
    return ogcFilter?.body;
};

export default {
    cql,
    ogc
};