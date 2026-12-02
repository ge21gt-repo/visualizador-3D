import axios from "axios";

const Authorization = sessionStorage.getItem("token");

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080",
  headers: {
    "Authorization": Authorization ? `Bearer ${Authorization}` : undefined,
  }
});

export const proxyClient = axios.create();

export const PROXY_URL =
  `${import.meta.env.VITE_PROXY_URL}?cache=false&url=` as string;

export const PROXY_URL_WITH_CACHE =
  `${import.meta.env.VITE_PROXY_URL}?cache=true&url=` as string;

httpClient.interceptors.request.use(async (config) => {
  const token = sessionStorage.getItem("token");
  if (token && token != 'null' && !config.headers["Authorization"]) config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

const IDESP_URL = import.meta.env.VITE_IDESP_URL as string;

/**
 * O token da sessão do IDESP só deve acompanhar requisições aos próprios
 * serviços do IDESP (geonetwork/geoserver/simm-api). Serviços OWS de terceiros
 * (ex.: GeoSampa) não esperam a credencial e alguns WAFs (ex.: PRODAM)
 * bloqueiam a requisição quando ela está presente.
 *
 * IMPORTANTE: avaliar sempre a URL de DESTINO, nunca a URL já embrulhada no
 * proxy. VITE_PROXY_URL começa com VITE_IDESP_URL, então a URL embrulhada
 * pareceria ser do IDESP mesmo quando o destino real é de terceiros.
 */
export function isIdespUrl(url?: string): boolean {
  return !!IDESP_URL && !!url?.startsWith(IDESP_URL);
}

proxyClient.interceptors.request.use(async (config) => {
  const token = sessionStorage.getItem("token");
  const isIdespService = isIdespUrl(config.url);
  if (token && token != 'null' && isIdespService && !config.headers["Authorization"]) config.headers["Authorization"] = `Bearer ${token}`;

  if (!config.url) throw new Error("URL not defined");

  // "x-proxy-uncache" é uma flag interna para escolher o proxy sem cache.
  // Precisa ser removida antes do envio: como header real ela dispara um
  // preflight CORS que o proxy rejeita (Access-Control-Allow-Headers).
  const uncache = config.headers?.["x-proxy-uncache"];
  if (uncache) delete config.headers["x-proxy-uncache"];

  if (
    (PROXY_URL.startsWith("http") || config.url?.startsWith("http://")) &&
    !config?.headers?.["x-proxy-retried"]
  )
    if (uncache)
      config.url = PROXY_URL + encodeURIComponent(config.url!);
    else config.url = PROXY_URL_WITH_CACHE + encodeURIComponent(config.url!);

  return config;
});

proxyClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const [_, url] = error.config.url.split(PROXY_URL);

    try {
      if (!error?.config?.headers?.["x-proxy-retried"] && url) {
        const res = await proxyClient({
          url: decodeURIComponent(url),
          method: error.config.method,
          data: error.config.data,
          headers: {
            ...error.config.headers,
            "x-proxy-retried": "true",
          },
        });

        return Promise.resolve(res);
      }
    } catch (error) {
      console.error(error);
    }
    return Promise.reject(error);
  },
);
