/* eslint-disable @typescript-eslint/no-explicit-any */
import { includes, isNil } from 'lodash';
import filterBuild from './FilterBuilder';
export const logical = ["and", "or", "not"];
export const logicalOperators = {
    'and': "and",
    'or': "or",
    'not': "not"
};
export const operators = {
    '=': "equalTo",
    "<>": "notEqualTo",
    "><": "between",
    '<': "lessThen",
    '<=': "lessThenOrEqualTo",
    '>': "greaterThen",
    '>=': "greaterThenOrEqualTo",
    'like': "like",
    'ilike': "ilike"
};

export const fromObject: any = (filterBuilder: any = filterBuild()) => ({ type, filters = [], value, property, lowerBoundary, upperBoundary }: any) => {
    if (includes(logical, type)) {
        return filterBuilder[type](
            ...filters.map(fromObject(filterBuilder))
        );
    }
    return filterBuilder.property(property)[operators[type as keyof typeof operators]](isNil(value) ? lowerBoundary : value, upperBoundary);
};

export default fromObject;