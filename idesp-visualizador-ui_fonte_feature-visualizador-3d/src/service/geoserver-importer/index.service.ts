import { AxiosError } from "axios";
import { httpClient } from "../api";

/**
 * Upload vetor (PI2-389): a carga vai direto para o Importer do GeoServer
 * (/rest/imports), com o token Keycloak do próprio usuário. Quem garante a
 * permissão é o GeoServer, que restringe a carga à workspace de upload.
 */

function defaultGeoserverUrl() {
  try {
    return `${new URL(import.meta.env.VITE_CONTEXT_URL).origin}/geoserver`;
  } catch {
    return "/geoserver";
  }
}

// Um GeoServer só para IDESP e SIMM: VITE_GEOSERVER_URL sobrescreve o padrão
// deduzido do host do visualizador (ex.: https://homologa.idesp.sp.gov.br/geoserver).
export const UPLOAD_GEOSERVER_URL = (
  (import.meta.env.VITE_GEOSERVER_URL as string | undefined) ||
  defaultGeoserverUrl()
).replace(/\/+$/, "");
export const UPLOAD_WORKSPACE =
  (import.meta.env.VITE_UPLOAD_WORKSPACE as string | undefined) ||
  "visualizador";
export const UPLOAD_DATASTORE =
  (import.meta.env.VITE_UPLOAD_DATASTORE as string | undefined) ||
  "banco_visualizador";

export const UPLOAD_MAX_FILE_SIZE = 50_000_000;
export const UPLOAD_EXTENSIONS = [".kml", ".kmz", ".zip"];

const IMPORTS_URL = `${UPLOAD_GEOSERVER_URL}/rest/imports`;
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 10 * 60 * 1000;

export type TaskState =
  | "PENDING"
  | "READY"
  | "RUNNING"
  | "NO_CRS"
  | "NO_BOUNDS"
  | "NO_FORMAT"
  | "BAD_FORMAT"
  | "ERROR"
  | "CANCELED"
  | "COMPLETE";

export type ImportTask = {
  id: number;
  state: TaskState;
  errorMessage?: string;
  messages?: { level?: string; message?: string }[];
  layer?: { name?: string; title?: string; originalName?: string };
};

export type UploadedLayer = { name: string; title: string };

export type UploadStage = "upload" | "prepare" | "import";

const PENDING_STATES: TaskState[] = ["PENDING", "READY", "RUNNING"];

const STATE_MESSAGES: Partial<Record<TaskState, string>> = {
  NO_FORMAT: "Formato de arquivo não reconhecido. Envie KML, KMZ ou shapefile compactado em .zip.",
  BAD_FORMAT: "O arquivo está corrompido ou em um formato inválido.",
  NO_CRS: "Não foi possível identificar o sistema de coordenadas. Confira se o shapefile tem o arquivo .prj.",
  NO_BOUNDS: "Não foi possível calcular a extensão da camada. Confira se o arquivo tem geometrias válidas.",
  CANCELED: "A importação foi cancelada no GeoServer.",
  ERROR: "O GeoServer não conseguiu importar o arquivo.",
};

export function getExtension(fileName: string) {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot).toLowerCase();
}

/**
 * O Importer descompacta .zip mas não reconhece .kmz. Como o KMZ é um zip com
 * o doc.kml dentro, basta enviá-lo com a extensão .zip.
 */
export function uploadFileName(fileName: string) {
  if (getExtension(fileName) !== ".kmz") return fileName;
  return fileName.slice(0, -".kmz".length) + ".zip";
}

/** Mensagem específica da task que falhou (item 9 do card). */
export function describeTaskProblem(task: ImportTask, detail?: string) {
  const base = STATE_MESSAGES[task.state] ?? `Situação inesperada: ${task.state}.`;
  const details = [
    task.errorMessage,
    detail,
    ...(task.messages ?? []).map((m) => m.message),
  ].filter((text): text is string => !!text?.trim());
  const unique = Array.from(new Set(details));
  const layer = task.layer?.originalName ?? task.layer?.name;
  const prefix = layer ? `${layer}: ` : "";
  return unique.length
    ? `${prefix}${base} Detalhe: ${unique.join(" | ")}`
    : `${prefix}${base}`;
}

/**
 * Um .zip pode trazer mais de um shapefile (uma task por arquivo). Com uma
 * task só valem o nome e o título digitados; com várias, cada camada recebe o
 * nome original do arquivo como sufixo.
 */
export function layerForTask(
  { name, title }: { name: string; title?: string },
  task: ImportTask,
  total: number,
): UploadedLayer {
  const baseTitle = title?.trim() || name;
  if (total <= 1) return { name, title: baseTitle };
  const original = task.layer?.originalName ?? task.layer?.name ?? `${task.id}`;
  const suffix = original.toLowerCase().replace(/[^a-z0-9_]+/g, "_");
  return { name: `${name}_${suffix}`, title: `${baseTitle} - ${original}` };
}

/**
 * Serviço "ows" no formato que o painel de camadas já sabe abrir. Usa o
 * serviço da workspace: o endereço por camada (/<workspace>/<camada>/ows) só
 * responde para administrador do GeoServer (404 para os demais), e aí o painel
 * esconde a camada e o mapa não a desenha. O parâmetro "layer" (ignorado pelo
 * GeoServer) deixa a URL única por camada: o proxy guarda o capabilities em
 * cache pela URL e, sem isso, devolveria uma cópia sem a camada recém-criada.
 */
export function makeUploadedLayerService(layerName: string) {
  return {
    type: "ows",
    url: `${UPLOAD_GEOSERVER_URL}/${UPLOAD_WORKSPACE}/ows?service=WMS&request=GetCapabilities&version=1.3.0&layer=${encodeURIComponent(layerName)}`,
    layerName: `${UPLOAD_WORKSPACE}:${layerName}`,
  };
}

/**
 * Nome e título da camada para o Importer. O nativeName (nome da tabela) vai
 * junto: sem ele, quando já existe uma tabela com o nome do arquivo (ex.: todo
 * KMZ traz "doc"), o Importer cria "doc3" e descarta o nome digitado.
 */
export function layerUpdate(target: UploadedLayer) {
  return { layer: { ...target, nativeName: target.name } };
}

/**
 * Corpo do PUT que recalcula o bbox. O "metadata" vazio evita um erro 500 do
 * GeoServer (2.25) nas camadas vindas de shapefile, que o Importer cria com o
 * mapa de metadados nulo.
 */
export const RECALCULATE_BOUNDS_BODY = {
  featureType: { enabled: true, metadata: { entry: [] } },
};

type GeographicBoundingBox = {
  westBoundLongitude?: number;
  eastBoundLongitude?: number;
  southBoundLatitude?: number;
  northBoundLatitude?: number;
};

/**
 * Extensão que dá para usar no zoom? Sem o recálculo do bbox o GeoServer
 * anuncia 0,0,-1,-1 (mínimo maior que o máximo), e mover o mapa para lá o
 * tiraria de cima dos dados.
 */
export function hasUsableExtent(bbox?: GeographicBoundingBox) {
  const { westBoundLongitude: west, eastBoundLongitude: east } = bbox ?? {};
  const { southBoundLatitude: south, northBoundLatitude: north } = bbox ?? {};
  if (![west, east, south, north].every(Number.isFinite)) return false;
  return west! <= east! && south! <= north!;
}

export function describeHttpError(error: unknown) {
  if (!(error instanceof AxiosError)) return (error as Error)?.message;
  const status = error.response?.status;
  // 401 também vem quando o GeoServer não aceita o token do usuário logado
  // (ex.: usuário sem nenhuma role de cliente no Keycloak).
  if (status === 401)
    return "O GeoServer não aceitou o seu login para publicar. Entre novamente; se continuar, avise o suporte.";
  if (status === 403)
    return `O GeoServer recusou a publicação na workspace "${UPLOAD_WORKSPACE}". Avise o suporte.`;
  if (status === 413) return "O arquivo é maior que o limite aceito pelo servidor.";
  const data = error.response?.data;
  const message =
    typeof data === "string" ? data : data?.message ?? data?.error ?? undefined;
  return message || error.message;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function toTasks(data?: {
  task?: ImportTask;
  tasks?: ImportTask[];
}): ImportTask[] {
  if (data?.task) return [data.task];
  return data?.tasks ?? [];
}

async function createImport(): Promise<number> {
  const { data } = await httpClient.post(IMPORTS_URL, {
    import: {
      targetWorkspace: { workspace: { name: UPLOAD_WORKSPACE } },
      targetStore: { dataStore: { name: UPLOAD_DATASTORE } },
    },
  });
  return data.import.id;
}

async function uploadFile(importId: number, file: File) {
  const formData = new FormData();
  formData.append("filedata", file, uploadFileName(file.name));
  const { data } = await httpClient.post(
    `${IMPORTS_URL}/${importId}/tasks`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return toTasks(data);
}

async function getTask(importId: number, taskId: number): Promise<ImportTask> {
  const { data } = await httpClient.get(
    `${IMPORTS_URL}/${importId}/tasks/${taskId}`,
  );
  return data.task;
}

async function getTaskProgressMessage(importId: number, taskId: number) {
  try {
    const { data } = await httpClient.get(
      `${IMPORTS_URL}/${importId}/tasks/${taskId}/progress`,
    );
    return data?.message as string | undefined;
  } catch {
    return undefined;
  }
}

async function getTaskLayerName(importId: number, taskId: number) {
  const { data } = await httpClient.get(
    `${IMPORTS_URL}/${importId}/tasks/${taskId}/layer`,
  );
  return data?.layer?.name as string;
}

/**
 * O KML entra na análise com bbox vazio e o Importer só calcula a extensão
 * depois de gravar no banco; como a camada tem saído com o bbox vazio, pede
 * ao GeoServer para recalcular a partir dos dados (o mesmo que o "Calcular a
 * partir dos dados" da tela da camada).
 */
async function recalculateBounds(layerName: string) {
  try {
    await httpClient.put(
      `${UPLOAD_GEOSERVER_URL}/rest/workspaces/${UPLOAD_WORKSPACE}/datastores/${UPLOAD_DATASTORE}/featuretypes/${layerName}?recalculate=nativebbox,latlonbbox`,
      RECALCULATE_BOUNDS_BODY,
    );
  } catch (error) {
    // A camada já foi publicada; sem o recálculo só o bbox fica como veio.
    console.warn(`Não foi possível recalcular o bbox de ${layerName}`, error);
  }
}

async function deleteImport(importId: number) {
  try {
    await httpClient.delete(`${IMPORTS_URL}/${importId}`);
  } catch {
    /* limpeza best-effort: a carga já falhou e o erro original é o que importa */
  }
}

async function failWithTasks(importId: number, tasks: ImportTask[]) {
  const messages = await Promise.all(
    tasks.map(async (task) =>
      describeTaskProblem(
        task,
        task.state === "ERROR"
          ? await getTaskProgressMessage(importId, task.id)
          : undefined,
      ),
    ),
  );
  throw new Error(messages.join("\n"));
}

/**
 * Cria a importação na workspace/fonte de upload, envia o arquivo, aplica
 * nome e título, executa e acompanha até o fim. Devolve as camadas publicadas.
 */
export async function importVectorFile(
  { file, name, title }: { file: File; name: string; title?: string },
  onStage?: (stage: UploadStage) => void,
): Promise<UploadedLayer[]> {
  onStage?.("upload");
  const importId = await createImport();

  try {
    const uploaded = await uploadFile(importId, file);

    onStage?.("prepare");
    let tasks = await Promise.all(uploaded.map((t) => getTask(importId, t.id)));

    // Arquivos soltos dentro do zip (ícones do KMZ, .txt...) viram tasks sem
    // formato; só atrapalham quando não sobra nenhuma camada para importar.
    const ready = tasks.filter((task) => task.state === "READY");
    const unknown = tasks.filter((task) => task.state === "NO_FORMAT");
    if (ready.length && unknown.length) {
      await Promise.all(
        unknown.map((task) =>
          httpClient.delete(`${IMPORTS_URL}/${importId}/tasks/${task.id}`),
        ),
      );
      tasks = ready.concat(
        tasks.filter((task) => !["READY", "NO_FORMAT"].includes(task.state)),
      );
    }

    const blocked = tasks.filter((task) => task.state !== "READY");
    if (!tasks.length || blocked.length)
      await failWithTasks(
        importId,
        blocked.length ? blocked : [{ id: 0, state: "NO_FORMAT" }],
      );

    const targets = tasks.map((task) =>
      layerForTask({ name, title }, task, tasks.length),
    );
    await Promise.all(
      tasks.map((task, i) =>
        httpClient.put(
          `${IMPORTS_URL}/${importId}/tasks/${task.id}/layer`,
          layerUpdate(targets[i]),
        ),
      ),
    );

    onStage?.("import");
    try {
      await httpClient.post(`${IMPORTS_URL}/${importId}?async=true`);
    } catch (error) {
      // Arquivo grande pode estourar o timeout do proxy enquanto o GeoServer
      // segue importando; nesse caso o acompanhamento abaixo decide.
      const status = (error as AxiosError)?.response?.status;
      if (status !== 502 && status !== 504) throw error;
    }

    const startedAt = Date.now();
    let finished = tasks;
    while (finished.some((task) => PENDING_STATES.includes(task.state))) {
      if (Date.now() - startedAt > POLL_TIMEOUT_MS)
        throw new Error(
          "A importação está demorando mais que o esperado. Verifique a camada no GeoServer antes de tentar de novo.",
        );
      await sleep(POLL_INTERVAL_MS);
      finished = await Promise.all(tasks.map((t) => getTask(importId, t.id)));
    }

    const failed = finished.filter((task) => task.state !== "COMPLETE");
    if (failed.length) await failWithTasks(importId, failed);

    // O GeoServer pode ajustar o nome se já existir uma camada igual.
    const layers = await Promise.all(
      finished.map(async (task, i) => ({
        name: (await getTaskLayerName(importId, task.id)) ?? targets[i].name,
        title: targets[i].title,
      })),
    );
    await Promise.all(layers.map((layer) => recalculateBounds(layer.name)));
    return layers;
  } catch (error) {
    await deleteImport(importId);
    throw error;
  }
}
