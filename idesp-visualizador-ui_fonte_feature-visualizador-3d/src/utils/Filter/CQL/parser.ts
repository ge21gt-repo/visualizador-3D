const fromWKT = (text: string) => {
    console.log(text);
    throw new Error("WKT parsing for CQL filter not supported yet");
}; // TODO: use wkt-parser

const spatialOperators = {
    INTERSECTS: "INTERSECTS",
    BBOX: "BBOX",
    CONTAINS: "CONTAINS",
    DWITHIN: "DWITHIN",
    WITHIN: "WITHIN"
};
export const patterns = {
    PROPERTY: /^[_a-zA-Z]\w*/,
    COMPARISON: /(=|><|<>|<=|<|>=|>|LIKE)/i,
    IS_NULL: /^IS NULL/i,
    COMMA: /^,/,
    LOGICAL: /^(AND|OR)/i,
    VALUE: /^('([^']|'')*'|-?\d+(\.\d*)?|\.\d+)/,
    LPAREN: /^\(/,
    RPAREN: /^\)/,
    SPATIAL: /^(BBOX|INTERSECTS|DWITHIN|WITHIN|CONTAINS)/i,
    NOT: /^NOT/i,
    BETWEEN: /^BETWEEN/i,
    GEOMETRY: (text: string) => {
        let type = /^(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON|GEOMETRYCOLLECTION)/.exec(text);
        if (type) {
            let len = text.length;
            let idx = text.indexOf("(", type[0].length);
            if (idx > -1) {
                let depth = 1;
                while (idx < len && depth > 0) {
                    idx++;
                    switch (text.charAt(idx)) {
                        case '(':
                            depth++;
                            break;
                        case ')':
                            depth--;
                            break;
                        default:
                        // in default case, do nothing
                    }
                }
            }
            return [text.substr(0, idx + 1)];
        }
        return null;
    },
    END: /^$/
};
const follows = {
    LPAREN: ['GEOMETRY', 'SPATIAL', 'PROPERTY', 'VALUE', 'LPAREN'],
    RPAREN: ['NOT', 'LOGICAL', 'END', 'RPAREN'],
    PROPERTY: ['COMPARISON', 'BETWEEN', 'COMMA', 'IS_NULL'],
    BETWEEN: ['VALUE'],
    IS_NULL: ['END'],
    COMPARISON: ['VALUE'],
    COMMA: ['GEOMETRY', 'VALUE', 'PROPERTY'],
    VALUE: ['LOGICAL', 'COMMA', 'RPAREN', 'END'],
    SPATIAL: ['LPAREN'],
    LOGICAL: ['NOT', 'VALUE', 'SPATIAL', 'PROPERTY', 'LPAREN'],
    NOT: ['PROPERTY', 'LPAREN'],
    GEOMETRY: ['COMMA', 'RPAREN']
};


const operators = {
    '=': '=',
    '<>': "<>",
    '<': '<',
    '<=': '<=',
    '>': '>',
    '>=': '>=',
    'LIKE': 'like',
    'ILIKE': 'ilike',
    'BETWEEN': '><',
    'IS NULL': 'isNull'
};

const logical = {
    'AND': "and",
    'OR': "or",
    'NOT': "not"
};

const precedence = {
    'RPAREN': 3,
    'LOGICAL': 2,
    'COMPARISON': 1
};
const tryToken = (text: string, pattern: any) => {
    if (pattern instanceof RegExp) {
        return pattern.exec(text);
    }
    return pattern(text);
};
const nextToken = (text: string, tokens: Array<keyof typeof patterns>): {
    type: keyof typeof patterns,
    text: string,
    remainder: string
} => {
    let i;
    let token;
    let len = tokens.length;
    for (i = 0; i < len; i++) {
        token = tokens[i];
        let pat = patterns[token];
        let matches = tryToken(text, pat);
        if (matches) {
            let match = matches[0];
            let remainder = text.substr(match.length).replace(/^\s*/, "");
            return {
                type: token,
                text: match,
                remainder: remainder
            };
        }
    }

    let msg = "ERROR: In parsing: [" + text + "], expected one of: ";
    for (i = 0; i < len; i++) {
        token = tokens[i];
        msg += "\n    " + token + ": " + patterns[token as keyof typeof patterns];
    }

    throw new Error(msg);
};
const tokenize = (text: string) => {
    let results = [];
    let token;
    const expect: Array<keyof typeof follows> = ["NOT", "GEOMETRY", "SPATIAL", "PROPERTY", "LPAREN"];
    let text2 = text;
    let expect2 = expect;
    do {
        token = nextToken(text2, expect2);
        text2 = token.remainder;
        expect2 = follows[token.type as keyof typeof follows] as any;
        if (token.type !== "END" && !expect2) {
            throw new Error("No follows list for " + token.type);
        }
        results.push(token);
    } while (token.type !== "END");

    return results;
};


const buildAst = (tokens: any) => {
    let operatorStack = [];
    let postfix: any = [];

    while (tokens.length) {
        let tok = tokens.shift();
        switch (tok.type) {
            case "PROPERTY":
            case "GEOMETRY":
            case "VALUE":
                postfix.push(tok);
                break;
            case "COMPARISON":
            case "BETWEEN":
            case "IS_NULL":
            case "LOGICAL":
                let p = precedence[tok.type as keyof typeof precedence];

                while (operatorStack.length > 0 &&
                    (precedence[operatorStack[operatorStack.length - 1].type as keyof typeof precedence] as number <= p)
                ) {
                    postfix.push(operatorStack.pop());
                }

                operatorStack.push(tok);
                break;
            case "SPATIAL":
            case "NOT":
            case "LPAREN":
                operatorStack.push(tok);
                break;
            case "RPAREN":
                while (operatorStack.length > 0 &&
                    (operatorStack[operatorStack.length - 1].type !== "LPAREN")
                ) {
                    postfix.push(operatorStack.pop());
                }
                operatorStack.pop(); // toss out the LPAREN

                if (operatorStack.length > 0 &&
                    operatorStack[operatorStack.length - 1].type === "SPATIAL") {
                    postfix.push(operatorStack.pop());
                }
                break;
            case "COMMA":
            case "END":
                break;
            default:
                throw new Error("Unknown token type " + tok.type);
        }
    }

    while (operatorStack.length > 0) {
        postfix.push(operatorStack.pop());
    }

    function buildTree(): any {
        let tok = postfix.pop();
        switch (tok.type) {
            case "LOGICAL":
                let rhs = buildTree();
                let lhs = buildTree();
                return ({
                    filters: [lhs, rhs],
                    type: logical[tok.text.toUpperCase() as keyof typeof logical]
                });
            case "NOT":
                let operand = buildTree();
                return ({
                    filters: [operand],
                    type: logical.NOT
                });
            case "BETWEEN": {
                postfix.pop(); // unneeded AND token here
                let max = buildTree();
                let min = buildTree();
                const property = buildTree();
                return ({
                    property,
                    lowerBoundary: min,
                    upperBoundary: max,
                    type: operators.BETWEEN
                });
            }
            case "COMPARISON": {
                let value = buildTree();
                const property = buildTree();
                return ({
                    property,
                    value: value,
                    type: operators[tok.text.toUpperCase() as keyof typeof operators]
                });
            }
            case "IS_NULL": {
                const property = buildTree();
                return ({
                    property,
                    type: operators[tok.text.toUpperCase() as keyof typeof operators]
                });
            }
            case "VALUE":
                let match = tok.text.match(/^'(.*)'$/);
                if (match) {
                    return match[1].replace(/''/g, "'");
                }
                return Number(tok.text);
            case "SPATIAL":
                switch (tok.text.toUpperCase()) {
                    case "BBOX": {
                        let maxy = buildTree();
                        let maxx = buildTree();
                        let miny = buildTree();
                        let minx = buildTree();
                        let property = buildTree();

                        return ({
                            type: spatialOperators.BBOX,
                            property,
                            value: [minx, miny, maxx, maxy] // TODO: evaluate this special case
                        });
                    }
                    case "INTERSECTS": {
                        const value = buildTree();
                        const property = buildTree();
                        return ({
                            type: spatialOperators.INTERSECTS,
                            property,
                            value
                        });
                    }
                    case "WITHIN": {
                        let value = buildTree();
                        let property = buildTree();
                        return ({
                            type: spatialOperators.WITHIN,
                            property,
                            value
                        });
                    }
                    case "CONTAINS": {
                        let value = buildTree();
                        const property = buildTree();
                        return ({
                            type: spatialOperators.CONTAINS,
                            property,
                            value
                        });
                    }
                    case "DWITHIN": {
                        let distance = buildTree();
                        let value = buildTree();
                        const property = buildTree();
                        return ({
                            type: spatialOperators.DWITHIN,
                            value,
                            property,
                            distance: Number(distance)
                        });
                    }
                    default:
                        return null;
                }
            case "GEOMETRY":
                return fromWKT(tok.text);
            default:
                return tok.text;
        }
    }

    let result = buildTree();
    if (postfix.length > 0) {
        let msg = "Remaining tokens after building AST: \n";
        for (let i = postfix.length - 1; i >= 0; i--) {
            msg += postfix[i].type + ": " + postfix[i].text + "\n";
        }
        throw new Error(msg);
    }

    return result;
};

export const read = (text: any) => buildAst(tokenize(text));