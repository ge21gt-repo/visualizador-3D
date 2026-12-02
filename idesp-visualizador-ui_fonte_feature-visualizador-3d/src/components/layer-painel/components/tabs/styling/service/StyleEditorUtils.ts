import { isString } from "lodash";

export const getNameParts = (name: string | string[]) => {
    const layerPart = isString(name) && name.split(':') || [];
    return {
        workspace: layerPart[1] && layerPart[0],
        name: layerPart[1] || layerPart[0]
    };
};

export const stringifyNameParts = ({ name, workspace }: { name: string, workspace: { name: string } }) => `${workspace && workspace.name && `${workspace.name}:` || ''}${name}`;

export default {

    getNameParts,
    stringifyNameParts,

};