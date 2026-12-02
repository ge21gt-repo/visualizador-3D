export const jsonLower = (obj = {}) => JSON.stringify(obj).toLowerCase();
export function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}