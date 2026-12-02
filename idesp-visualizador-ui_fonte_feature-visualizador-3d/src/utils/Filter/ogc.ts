/* eslint-disable @typescript-eslint/no-explicit-any */

export const ogcProperty = {
    PropertyIsEqualTo: 'PropertyIsEqualTo',
    PropertyIsGreaterThan: 'PropertyIsGreaterThan',
    PropertyIsLessThan: 'PropertyIsLessThan',
    PropertyIsGreaterThanOrEqualTo: 'PropertyIsGreaterThanOrEqualTo',
    PropertyIsLessThanOrEqualTo: 'PropertyIsLessThanOrEqualTo',
    PropertyIsNotEqualTo: 'PropertyIsNotEqualTo',
    PropertyIsBetween: 'PropertyIsBetween',
    PropertyIsLike: 'PropertyIsLike',
    PropertyIsNull: 'PropertyIsNull'
}

const ogcComparisonOperators = {
    "=": (ns = "ogc", content: string) => `<${ns}:PropertyIsEqualTo>${content}</${ns}:PropertyIsEqualTo>`,
    ">": (ns = "ogc", content: string) => `<${ns}:PropertyIsGreaterThan>${content}</${ns}:PropertyIsGreaterThan>`,
    "<": (ns = "ogc", content: string) => `<${ns}:PropertyIsLessThan>${content}</${ns}:PropertyIsLessThan>`,
    ">=": (ns = "ogc", content: string) => `<${ns}:PropertyIsGreaterThanOrEqualTo>${content}</${ns}:PropertyIsGreaterThanOrEqualTo>`,
    "<=": (ns = "ogc", content: string) => `<${ns}:PropertyIsLessThanOrEqualTo>${content}</${ns}:PropertyIsLessThanOrEqualTo>`,
    "<>": (ns = "ogc", content: string) => `<${ns}:PropertyIsNotEqualTo>${content}</${ns}:PropertyIsNotEqualTo>`,
    "><": (ns = "ogc", content: string) => `<${ns}:PropertyIsBetween>${content}</${ns}:PropertyIsBetween>`,
    "like": (ns = "ogc", content: string) => `<${ns}:PropertyIsLike matchCase="true" wildCard="*" singleChar="." escapeChar="!">${content}</${ns}:PropertyIsLike>`,
    "ilike": (ns = "ogc", content: string) => `<${ns}:PropertyIsLike matchCase="false" wildCard="*" singleChar="." escapeChar="!">${content}</${ns}:PropertyIsLike>`,
    "isNull": (ns = "ogc", content: string) => `<${ns}:PropertyIsNull>${content}</${ns}:PropertyIsNull>`
};

export const ogcOperators = {
    And: 'And',
    Or: 'Or',
    Not: 'Not',
}

const ogcLogicalOperators = {
    "AND": (ns = "ogc", content: string) => `<${ns}:And>${content}</${ns}:And>`,
    "OR": (ns = "ogc", content: string) => `<${ns}:Or>${content}</${ns}:Or>`,
    "NOR": (ns = "ogc", content: string) => `<${ns}:Not><${ns}:Or>${content}</${ns}:Or></${ns}:Not>`,
    "NOT": (ns = "ogc", content: string) => `<${ns}:Not>${content}</${ns}:Not>`
};

const ogcSpatialOperators = {
    "INTERSECTS": (ns = "ogc", content: string) => `<${ns}:Intersects>${content}</${ns}:Intersects>`,
    "BBOX": (ns = "ogc", content: string) => `<${ns}:BBOX>${content}</${ns}:BBOX>`,
    "CONTAINS": (ns = "ogc", content: string) => `<${ns}:Contains>${content}</${ns}:Contains>`,
    "DWITHIN": (ns = "ogc", content: string) => `<${ns}:DWithin>${content}</${ns}:DWithin>`,
    "WITHIN": (ns = "ogc", content: string) => `<${ns}:Within>${content}</${ns}:Within>`
};

const sortOperator = (service = "wfs", content: string | string[]) => `<${service}:SortProperty>${Array.isArray(content) ? content.join("") : content}</${service}:SortProperty>`
const propertyName = (ns = "ogc", name: string) => `<${ns}:PropertyName>${name}</${ns}:PropertyName>`;
const upperPropery = (ns = "ogc", content: string) => `<${ns}:Function name="strToUpperCase">${content}</${ns}:Function>`;
const sortOrder = (service = "wfs", name: string) => `<${service}:SortOrder>${name}</${service}:SortOrder>`;
const valueReference = (ns = "ogc", name: string) => `<${ns}:ValueReference>${name}</${ns}:ValueReference>`;
const literal = (ns = "ogc", value: string) => `<${ns}:Literal>${value}</${ns}:Literal>`;
const lower = (ns = "ogc", value: string) => `<${ns}:LowerBoundary>${value}</${ns}:LowerBoundary>`;
const upper = (ns = "ogc", value: string) => `<${ns}:UpperBoundary>${value}</${ns}:UpperBoundary>`;
const multiop = (ns = "ogc", op: (ns: string, content: string) => string, content: any) => op(ns, Array.isArray(content) ? content.join("") : content);
const logical = {
    and: (ns = "ogc", content: string, ...other: any) => other && other.length > 0 ? multiop(ns, ogcLogicalOperators.AND, [content, ...other]) : multiop(ns, ogcLogicalOperators.AND, content),
    or: (ns = "ogc", content: string, ...other: any) => other && other.length > 0 ? multiop(ns, ogcLogicalOperators.OR, [content, ...other]) : multiop(ns, ogcLogicalOperators.OR, content),
    not: (ns = "ogc", content: string) => multiop(ns, ogcLogicalOperators.NOT, content),
    nor: (ns = "ogc", content: string, ...other: any) => other && other.length > 0 ? multiop(ns, ogcLogicalOperators.NOR, [content, ...other]) : multiop(ns, ogcLogicalOperators.NOR, content)
};


const spatial = {
    intersects: (ns = "ogc", ...args: any) => multiop(ns, ogcSpatialOperators.INTERSECTS, args),
    within: (ns = "ogc", ...args: any) => multiop(ns, ogcSpatialOperators.WITHIN, args),
    bbox: (ns = "ogc", ...args: any) => multiop(ns, ogcSpatialOperators.BBOX, args),
    dwithin: (ns = "ogc", ...args: any) => multiop(ns, ogcSpatialOperators.DWITHIN, args),
    contains: (ns = "ogc", ...args: any) => multiop(ns, ogcSpatialOperators.CONTAINS, args)
};
const distance = (ns = "ogc", content: string, units = "m") => `<${ns}:Distance units="${units}">${content}</${ns}:Distance>`;
const comparison = {
    equal: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators["="], args),
    greater: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators[">"], args),
    less: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators["<"], args),
    greaterOrEqual: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators[">="], args),
    lessOrEqual: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators["<="], args),
    notEqual: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators["<>"], args),
    between: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators["><"], args),
    like: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators.like, args),
    ilike: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators.ilike, args),
    isNull: (ns = "ogc", ...args: any) => multiop(ns, ogcComparisonOperators.isNull, args)
};

const ogcComparisonKeys = Object.keys(ogcComparisonOperators)

export {
    ogcComparisonOperators,
    ogcComparisonKeys,
    ogcLogicalOperators,
    ogcSpatialOperators,
    propertyName,
    upperPropery,
    sortOperator,
    valueReference,
    distance,
    literal,
    logical,
    spatial,
    comparison,
    sortOrder,
    lower,
    upper,
    multiop
};