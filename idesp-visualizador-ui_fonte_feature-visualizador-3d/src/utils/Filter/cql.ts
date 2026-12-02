/* eslint-disable @typescript-eslint/no-explicit-any */
const multiop = (op: (property: string, value: string, between?: string) => string, property: string, value: string, between?: string) => op(property, value, between);

const toText = (value: string | number) => isNaN(+value) ? `'${value}'` : value;

export const cqlComparisonOperators = {
    "=": (property: string, value: string) => `${property} = ${toText(value)}`,
    ">": (property: string, value: string) => `${property} > ${toText(value)}`,
    "<": (property: string, value: string) => `${property} < ${toText(value)}`,
    ">=": (property: string, value: string) => `${property} >= ${toText(value)}`,
    "<=": (property: string, value: string) => `${property} <= ${toText(value)}`,
    "<>": (property: string, value: string) => `${property} <> ${toText(value)}`,
    "><": (property: string, value: string, between?: string) => `${property} BETWEEN ${toText(value)} AND ${toText(between ?? "")}`,
    "like": (property: string, value: string) => `${property} LIKE ${toText(`%${value}%`)}`,
    "ilike": (property: string, value: string) => `${property} ILIKE ${toText(`%${value}%`)}`,
    "isNull": (property: string) => `${property} IS NULL`
};

export const comparison = {
    equal: (property: string, value: string) => multiop(cqlComparisonOperators["="], property, value),
    greater: (property: string, value: string) => multiop(cqlComparisonOperators[">"], property, value),
    less: (property: string, value: string) => multiop(cqlComparisonOperators["<"], property, value),
    greaterOrEqual: (property: string, value: string) => multiop(cqlComparisonOperators[">="], property, value),
    lessOrEqual: (property: string, value: string) => multiop(cqlComparisonOperators["<="], property, value),
    notEqual: (property: string, value: string) => multiop(cqlComparisonOperators["<>"], property, value),
    between: (property: string, value: string, between: string) => multiop(cqlComparisonOperators["><"], property, value, between),
    like: (property: string, value: string) => multiop(cqlComparisonOperators.like, property, value),
    ilike: (property: string, value: string) => multiop(cqlComparisonOperators.ilike, property, value),
    isNull: (property: string, value: string) => multiop(cqlComparisonOperators.isNull, property, value)
};