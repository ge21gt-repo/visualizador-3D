import { defaultCreateStyle } from "../../../../../../constants/geo.xmlbody";
import { proxyClient } from "../../../../../../service/api";
import { ContextMapService } from '../../../../../../service/context-map';
import { FeatureCollection } from '../../../../../Map/popup/identify/service';
import { toast } from "../../../../../ui/toast/use-toast";
type ClazzProps = {
    styleName: string;
    workspace: string;
    getMap: string;
    sld: string;
}

const contentTypes = {
    css: 'application/vnd.geoserver.geocss+css',
    sld: 'application/vnd.ogc.sld+xml',
    sldse: 'application/vnd.ogc.se+xml',
    zip: 'application/zip'
};

const basicAuthHeader = (service: any): { Authorization?: string } =>
    service?.username && service?.password
        ? { Authorization: `Basic ${btoa(`${service.username}:${service.password}`)}` }
        : {};

export class StylingService {
    static async getFields(layer: any, service: any): any {
        const server = layer.getMap.split('/').slice(0, -1).join('/') + '/wms';
        const fields = await FeatureCollection.describeFeatureType({
            server,
            layerName: layer.Name,
        })

        return fields.map((field: any) => ({
            label: `${field.name} (${field.localType})`,
            value: field.name
        }));
    }
    static async getFonts(layer: any, service: any): any {
        if (!layer.getMap || !service) return [];
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];

        const url = layer.getMap.split('/').slice(0, -1).join('/').replace(`/${workspace}`, "");
        const { data } = await proxyClient.get<{ fonts: string[] }>(`${url}/rest/fonts`, {
            headers: {
                'x-proxy-uncache': true,
                ...basicAuthHeader(service)
            }
        });
        return data?.fonts?.map?.(font => ({
            label: font,
            value: font
        })) ?? [];
    }
    static async doLogin(service: any, layer: any) {
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];

        const url = layer.getMap.split('/').slice(0, -1).join('/').replace(`/${workspace}`, "");
        try {
            await proxyClient.get(`${url}/rest/`, {
                headers: {
                    'x-proxy-uncache': true,
                    ...basicAuthHeader(service)
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    static toSld(sldObj: any) {
        return ContextMapService.toXml(sldObj);
    }

    static async updateClusterRest(url: string) {
        // const { status } = await proxyClient.post(`${url}/rest/reload`, {}, {
        //     headers: {
        //         'x-proxy-uncache': true,
        //     }
        // });

        // if (status !== 200) {
        //     toast({
        //         title: "Erro ao atualizar o cluster",
        //         description: "Não foi possível atualizar o cluster.",
        //         variant: "destructive"
        //     });
        // }
    }

    static async create(layer, service, newStyle) {
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];
        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }

        const url = urlParts.join('/').replace(`/${workspace}`, "");

        await proxyClient.post(`${url}/rest/styles.json`, defaultCreateStyle(newStyle, layer), {
            params: {
                name: newStyle.name,
            },
            headers: {
                'x-proxy-uncache': true,
                "Content-Type": contentTypes.sld,
                ...basicAuthHeader(service)
            }
        })

        await this.updateClusterRest(url);

    }

    static async update(layer, sld, style, service) {
        const styleUrl = style?.href.replace('.json', '');

        await proxyClient.put(styleUrl, sld, {
            headers: {
                'x-proxy-uncache': true,
                "Content-Type": contentTypes.sld,
                ...basicAuthHeader(service)
            }
        })

        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];

        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }
        const url = urlParts.join('/').replace(`/${workspace}`, "");

        await this.updateClusterRest(url);

    }
    static async deleteStyle(layer: any, service: any, styleName: string) {
        try {
            const style = await this.getStyleInfo(layer, service, styleName);

            const associated = await this.associatedStyles(layer, service);
            await this.removeAssociationWithStyle({ layer, newStyle: style, associated, service });

            await proxyClient.delete(style.href.replace(".json", ""), {
                headers: {
                    'x-proxy-uncache': true,
                    "Content-Type": contentTypes.sld,
                    ...basicAuthHeader(service)
                }
            });

            const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];
            const url = layer.getMap.split('/').slice(0, -1).join('/').replace(`/${workspace}`, "");

            await this.updateClusterRest(url);
        } catch (error) {
            console.error("Erro ao deletar estilo:", error);
            toast({
                title: "Erro ao deletar estilo",
                description: "Não foi possível deletar o estilo."
            });
        }
    }
    static async styleInfo(layer: any, service: any): Promise<{ styles: { style: { name: string; href: string; workspace?: string }[] } }> {
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];
        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }

        const url = urlParts.join('/').replace(`/${workspace}`, "");

        const { data } = await proxyClient.get(`${url}/rest/styles.json`, {
            headers: {
                'x-proxy-uncache': true,
            }
        })
        return data

    }
    static async associatedStyles(layer, service) {
        const layerName = !layer.Name.includes(':') ? layer.Name : layer.Name.split(':')[1];
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];
        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }

        const url = urlParts.join('/').replace(`/${workspace}`, "");

        const { data } = await proxyClient.get(`${url.replace(`/${workspace}`, "")}/rest/layers/${layerName}.json`, {
            headers: {
                'x-proxy-uncache': true,
                "Content-Type": contentTypes.sld,
                ...basicAuthHeader(service)
            }
        })

        if (!data?.layer?.styles?.style) {
            data.layer.styles = {
                style: [
                    data.layer.defaultStyle
                ]
            }
        }
        return data;
    }
    static async createAssociationWithStyle({ layer, newStyle, associated, service }) {
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];

        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }

        const url = urlParts.join('/').replace(`/${workspace}`, "");


        if (!Array.isArray(associated?.layer?.styles?.style)) {
            if (associated?.layer?.styles?.style) {
                associated.layer.styles = {
                    style: [
                        associated?.layer?.styles?.style
                    ]
                }
            } else {
                associated.layer.styles = {
                    style: [

                    ]
                }
            }
        }
        associated.layer.styles.style.push({
            name: newStyle.name,
            workspace: ""
        })

        const path = associated?.layer?.defaultStyle?.workspace ?
            `/workspaces/${associated.layer.defaultStyle.workspace}` : '';

        const layerName = !layer.Name.includes(':') ? layer.Name : layer.Name.split(':')[1];
        await proxyClient.put(`${url}/rest${path}/layers/${layerName}.json`, associated, {
            headers: {
                'x-proxy-uncache': true,
                ...basicAuthHeader(service)
            }
        })

        await this.updateClusterRest(url);

    }
    static async removeAssociationWithStyle({ layer, newStyle, associated, service }) {
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];
        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }

        const url = urlParts.join('/').replace(`/${workspace}`, "");
        associated.layer.styles.style = associated.layer.styles.style.filter(s => s.name !== newStyle.name);
        const layerName = !layer.Name.includes(':') ? layer.Name : layer.Name.split(':')[1];
        await proxyClient.put(`${url}/rest/layers/${layerName}.json`, associated, {
            headers: {
                'x-proxy-uncache': true,
                ...basicAuthHeader(service)
            }
        })
        await this.updateClusterRest(url);
    }
    static async getLayerStyleInfo(layer, service) {
        // https://vli.ge21gt.com.br/vligeoserver/rest/layers/treinamento:ge21_fca_trechos.json
        const workspace = !service.layerName.includes(':') ? undefined : service.layerName.split(':')[0];

        let urlParts = layer.getMap.split('/').slice(0, -1)

        if (urlParts.length > 3) {
            urlParts = urlParts.slice(0, 4);
        }

        const url = urlParts.join('/').replace(`/${workspace}`, "");

        const { data } = await proxyClient.get(`${url}/rest/layers/${layer.Name}.json`, {
            headers: {
                'x-proxy-uncache': true,
                "Content-Type": contentTypes.sld,
                ...basicAuthHeader(service)
            }
        });

        if (!Array.isArray(data?.layer?.styles?.style) && data?.layer?.styles?.style) {
            data.layer.styles = {
                style: [
                    data.layer.styles.style
                ]
            }
        }

        if (!data?.layer?.styles?.style) {
            data.layer.styles = {
                style: [
                    data.layer.defaultStyle
                ]
            }
        }

        return data;
    }
    static async getStyleInfo(layer, service, sldName) {
        const info = await StylingService.styleInfo(layer, service);

        if (Array.isArray(info.styles.style))
            return info.styles.style.find((style) => style.name === sldName);

        return info.styles.style;
    }
    static async getSld(service, sld) {

        const { data } = await proxyClient.get(sld.href.replace('.json', '.sld'), {
            headers: {
                'x-proxy-uncache': true,
                "Content-Type": contentTypes.sld,
                ...basicAuthHeader(service)
            }
        });

        return data;
    }
}