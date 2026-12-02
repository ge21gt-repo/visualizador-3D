export interface Xml {
    $version: number;
    $encoding: string;
}

export interface SearchStatus {
    $timestamp: string;
}

export interface BoundingBox {
    'ows:LowerCorner': string;
}

export interface Record {
    "dc:identifier": string;
    "dc:date": string;
    "dc:title": string;
    "dc:type": string;
    "dc:subject": string[];
    "dc:format": string[];
    "dct:abstract": string;
    "dc:description": string;
    "dc:language": string;
    "dc:source": string;
    "ows:BoundingBox": BoundingBox;
}

export interface SearchResults {
    "csw:Record": Record[];
    $numberOfRecordsMatched: number;
    $numberOfRecordsReturned: number;
    $nextRecord: number;
}

export interface GetRecordsResponse {
    "csw:SearchStatus": SearchStatus;
    "csw:SearchResults": SearchResults;
}

export interface CSWObject {
    "?xml": Xml;
    "csw:GetRecordsResponse": GetRecordsResponse;
}