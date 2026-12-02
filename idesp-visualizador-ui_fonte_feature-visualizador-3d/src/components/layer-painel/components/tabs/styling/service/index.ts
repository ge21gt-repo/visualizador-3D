/* eslint-disable @typescript-eslint/no-explicit-any */
import assign from 'object-assign';
import { getVersion } from './About';
import head from 'lodash/head';
import castArray from 'lodash/castArray';
import { httpClient } from '../../../../../../service/api';
import { getNameParts, stringifyNameParts } from './StyleEditorUtils';

const STYLE_MODULES = [
    { regex: /gt-css/, format: 'css' }
];

const contentTypes = {
    css: 'application/vnd.geoserver.geocss+css',
    sld: 'application/vnd.ogc.sld+xml',
    sldse: 'application/vnd.ogc.se+xml',
    zip: 'application/zip'
};

const getContentType = (format: string, languageVersion: { version: string }) => {
    if (format === 'sld') {
        return languageVersion && languageVersion.version && languageVersion.version === '1.1.0'
            ? contentTypes.sldse
            : contentTypes.sld;
    }
    return contentTypes[format] || contentTypes.sld;
};

const formatRequestData = ({ options = {}, format, baseUrl, name, workspace, languageVersion }: { options?: any, format: string, baseUrl: string, name: string, workspace: string, languageVersion: any }, isNameParam: boolean) => {
    const paramName = isNameParam ? { name: encodeURIComponent(name) } : {};
    const opts = {
        ...options,
        params: {
            ...options.params,
            ...paramName
        },
        headers: {
            ...(options.headers || {}),
            'Content-Type': getContentType(format, languageVersion)
        }
    };
    const url = `${baseUrl}rest/${workspace && `workspaces/${workspace}/` || ''}styles${!isNameParam ? `/${encodeURIComponent(name)}` : '.json'}`;
    return {
        options: opts,
        url
    };
};

export const getStyleBaseUrl = ({ geoserverBaseUrl, workspace, name, format = "json" }: { geoserverBaseUrl: string, workspace: string, name: string, format?: string }) => `${geoserverBaseUrl}rest/${workspace && `workspaces/${workspace}/` || ''}styles/${`${encodeURIComponent(name)}.${format}`}`;

const getStyleFormatFromFilename = (filename: string) => {
    return filename.split('.').pop();
};

const parseStyleMetadata = (metadata: any = {}) => {
    const entries = castArray(metadata?.entry || []);
    return entries.reduce((acc, entry) => ({
        ...acc,
        [entry['@key']]: entry.$
    }), {});
};

const updateStyleMetadata = ({ baseUrl: geoserverBaseUrl, styleName, metadata }: { baseUrl: string, styleName: string, metadata: any }) => {
    const styleUrl = getStyleBaseUrl({ ...getNameParts(styleName), geoserverBaseUrl });
    return httpClient.get(styleUrl)
        .then(({ data = {} } = {}) => {
            return httpClient.put(styleUrl, {
                style: {
                    ...data.style,
                    metadata: {
                        ...parseStyleMetadata(data.style?.metadata),
                        ...metadata
                    }
                }
            });
        });
};

export const saveStyle = (geoserverBaseUrl: string, styleName: string, body: any, options: any) => {
    const url = geoserverBaseUrl + "styles/" + encodeURI(styleName);
    const opts = assign({}, options);
    opts.headers = assign({}, opts.headers, { "Content-Type": "application/vnd.ogc.sld+xml" });
    return httpClient.put(url, body, opts);
};

export const getStyleService = ({ baseUrl }: { baseUrl: string }) => {
    return getVersion({ baseUrl })
        .then(({ version, manifest, fonts = [] }) => {
            if (!version) return null;
            const formats = (manifest || [])
                .map(({ name }) =>
                    head(STYLE_MODULES
                        .filter(({ regex }) => name.match(regex))
                        .map(({ format }) => format))
                ).filter(format => format);
            const geoserver = head(version.filter(({ name = '' }) => name.toLowerCase() === 'geoserver')) || {};
            return {
                baseUrl,
                version: geoserver.version,
                formats: [...formats, 'sld'],
                availableUrls: [],
                fonts
            };
        });
};

export const getStyle = ({ options, format, baseUrl, styleName }: { options: any, format: string, baseUrl: string, styleName: string }) => {
    const { name, workspace } = getNameParts(styleName);
    const data = formatRequestData({ options, format, baseUrl, name, workspace });
    return httpClient.get(data.url, data.options);
};

export const createStyle = ({ baseUrl, code, options, format = 'sld', styleName, languageVersion, metadata }: { baseUrl: string, code: any, options: any, format?: string, styleName: string, languageVersion: any, metadata: any }) => {
    const { name, workspace } = getNameParts(styleName);
    const data = formatRequestData({ options, format, baseUrl, name, workspace, languageVersion }, true);
    return httpClient.post(data.url, code, data.options)
        .then(() => {
            return metadata
                ? updateStyleMetadata({ baseUrl, styleName, metadata })
                    .then(() => null)
                    .catch(() => null)
                : null;
        });
};

export const updateStyle = ({ baseUrl, code, options, format = 'sld', styleName, languageVersion, metadata }: { baseUrl: string, code: any, options: any, format?: string, styleName: string, languageVersion: any, metadata: any }) => {
    const { name, workspace } = getNameParts(styleName);
    const data = formatRequestData({ options, format, baseUrl, name, workspace, languageVersion });
    return httpClient.put(data.url, code, data.options)
        .then(() => {
            return metadata
                ? updateStyleMetadata({ baseUrl, styleName, metadata })
                    .then(() => null)
                    .catch(() => null)
                : null;
        });
};

export const deleteStyle = ({ baseUrl, options, format = 'sld', styleName }: { baseUrl: string, options: any, format?: string, styleName: string }) => {
    const { name, workspace } = getNameParts(styleName);
    const data = formatRequestData({ options, format, baseUrl, name, workspace });
    return httpClient.delete(data.url, data.options);
};

export const getStylesInfo = ({ baseUrl: geoserverBaseUrl, styles = [] }: { baseUrl: string, styles: any[] }) => {
    const responses: any[] = [];
    let count = styles.length;
    return new Promise(function (resolve) {
        if (!styles || styles.length === 0) {
            resolve([]);
        } else {
            styles.forEach(({ name, href }, idx) =>
                httpClient.get(href || getStyleBaseUrl({ ...getNameParts(name), geoserverBaseUrl }))
                    .then(({ data }) => {
                        responses[idx] = assign({}, styles[idx], data && data.style && {
                            ...data.style,
                            ...(data.style.metadata && { metadata: parseStyleMetadata(data.style.metadata) }),
                            name: stringifyNameParts(data.style)
                        } || {});
                        count--;
                        if (count === 0) resolve(responses.filter(val => val));
                    })
                    .catch(() => {
                        responses[idx] = assign({}, styles[idx]);
                        count--;
                        if (count === 0) resolve(responses.filter(val => val));
                    })
            );
        }
    });
};

export const getStyleCodeByName = ({ baseUrl: geoserverBaseUrl, styleName, options }: { baseUrl: string, styleName: string, options: any }) => {
    const { name, workspace } = getNameParts(styleName);
    const url = getStyleBaseUrl({ name, workspace, geoserverBaseUrl });
    return httpClient.get(url, options)
        .then(response => {
            return response.data && response.data.style && response.data.style.name ?
                httpClient.get(getStyleBaseUrl({ workspace, geoserverBaseUrl, name: response.data.style.name, format: getStyleFormatFromFilename(response.data.style.filename) }))
                    .then(({ data: code }) => ({
                        ...response.data.style,
                        ...(response?.data?.style?.metadata && { metadata: parseStyleMetadata(response.data.style.metadata) }),
                        code
                    }))
                : null;
        });
};

const Api = {
    saveStyle,
    getStyleService,
    getStyle,
    createStyle,
    updateStyle,
    deleteStyle,
    getStylesInfo,
    getStyleCodeByName,
    updateStyleMetadata
};

export default Api;