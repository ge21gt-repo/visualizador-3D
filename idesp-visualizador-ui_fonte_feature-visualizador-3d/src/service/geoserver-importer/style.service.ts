import { AxiosError } from "axios";
import { httpClient } from "../api";
import {
  UPLOAD_GEOSERVER_URL,
  UPLOAD_WORKSPACE,
  describeHttpError,
} from "./index.service";

/**
 * Upload SLD: o estilo vai para a mesma workspace de upload do Upload Vetor
 * (PI2-389), pela REST do GeoServer e com o token Keycloak do usuário.
 */

export const STYLE_EXTENSIONS = [".sld"];

const WORKSPACE_URL = `${UPLOAD_GEOSERVER_URL}/rest/workspaces/${UPLOAD_WORKSPACE}`;
const SLD_CONTENT_TYPE = "application/vnd.ogc.sld+xml";

type StyleRef = { name: string; workspace?: string; href?: string };

/** SE 1.1 (ex.: exportado do QGIS) para SLD 1.0, que é o que o editor de estilos entende. */
export function toSld10(xml: string) {
  return xml
    .replace(/version="1\.1\.0"/, 'version="1.0.0"')
    .replace(/xmlns:se="http:\/\/www\.opengis\.net\/se"/, "")
    .replace(/se:/g, "")
    .replace(/SvgParameter/g, "CssParameter")
    .replace(
      /http:\/\/schemas\.opengis\.net\/sld\/1\.1\.0\/StyledLayerDescriptor\.xsd/,
      "http://schemas.opengis.net/sld/1.0.0/StyledLayerDescriptor.xsd",
    )
    .replace(/\s\s+/g, " ");
}

/** A camada é da workspace de upload deste GeoServer (ex.: publicada pelo Upload Vetor)? */
export function isUploadWorkspaceLayer(service?: {
  url?: string;
  layerName?: string;
}) {
  return (
    !!service?.layerName?.startsWith(`${UPLOAD_WORKSPACE}:`) &&
    !!service?.url?.startsWith(`${UPLOAD_GEOSERVER_URL}/`)
  );
}

export function describeStyleError(error: unknown, name: string) {
  if (error instanceof AxiosError && error.response?.status === 403) {
    const data = error.response.data;
    // É com 403 que o GeoServer recusa um nome de estilo já usado.
    if (typeof data === "string" && /already exists/i.test(data))
      return `Já existe um estilo "${name}" na workspace "${UPLOAD_WORKSPACE}". Escolha outro nome.`;
  }
  return describeHttpError(error);
}

/** Cria o estilo na workspace de upload já com o conteúdo do SLD. */
export async function uploadStyle({ name, sld }: { name: string; sld: string }) {
  await httpClient.post(`${WORKSPACE_URL}/styles`, toSld10(sld), {
    params: { name },
    headers: { "Content-Type": SLD_CONTENT_TYPE },
  });
}

/** Adiciona o estilo à lista de estilos da camada (sem trocar o padrão). */
export async function addStyleToLayer(layerName: string, styleName: string) {
  const url = `${WORKSPACE_URL}/layers/${layerName}.json`;
  const { data } = await httpClient.get(url);

  const current = data.layer.styles?.style;
  const styles: StyleRef[] = Array.isArray(current)
    ? current
    : current
      ? [current]
      : [];
  const alreadyAdded = styles.some(
    (style) =>
      style.name === styleName ||
      style.name === `${UPLOAD_WORKSPACE}:${styleName}`,
  );
  if (alreadyAdded) return;

  data.layer.styles = {
    ...data.layer.styles,
    style: [...styles, { name: styleName, workspace: UPLOAD_WORKSPACE }],
  };
  await httpClient.put(url, data);
}
