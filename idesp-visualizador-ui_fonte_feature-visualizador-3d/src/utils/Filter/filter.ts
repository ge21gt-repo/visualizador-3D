const filter = (ns = "ogc", content: any) => `<${ns}:Filter>${Array.isArray(content) ? content.join("") : content}</${ns}:Filter>`;
const fidFilter = (ns = "ogc", fid: string) =>
filter(ns, `<${ns}:FeatureId fid="${fid}"/>`);

const sort = (service = "wfs", content: any) => `<${service}:SortBy>${Array.isArray(content) ? content.join("") : content}</${service}:SortBy>`;

export {
    sort,
    fidFilter,
    filter
};
