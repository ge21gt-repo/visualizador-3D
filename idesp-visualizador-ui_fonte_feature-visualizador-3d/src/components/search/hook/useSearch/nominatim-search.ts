/* eslint-disable @typescript-eslint/no-explicit-any */
import { searchAcion } from "./util";

// Busca de endereços sem chave de API: Nominatim (OpenStreetMap), restrita ao
// Brasil e ao estado de São Paulo. Aceita texto livre ("Rua Barão de Jundiaí,
// Jundiaí", "Campinas", "Vila Arens, Jundiaí", "Avenida Paulista 1000").
// viewbox = oeste,norte,leste,sul do estado de SP; bounded=1 descarta o que cai fora.
const NOMINATIM = "https://nominatim.openstreetmap.org/search";
const VIEWBOX_SP = "-53.2,-19.7,-44.1,-25.4";
export const BUSCA_MIN_CARACTERES = 3;
export const BUSCA_LIMITE = 8;

// Enquadramento mínimo (graus) para endereço/ponto: ~130 m de cada lado.
const MARGEM_MINIMA = 0.0012;

const ROTULO_TIPO: Record<string, string> = {
  administrative: "Município",
  city: "Município",
  town: "Município",
  village: "Município",
  municipality: "Município",
  suburb: "Bairro",
  neighbourhood: "Bairro",
  quarter: "Bairro",
  residential: "Rua",
  primary: "Rua",
  secondary: "Rua",
  tertiary: "Rua",
  trunk: "Rodovia",
  motorway: "Rodovia",
  service: "Rua",
  unclassified: "Rua",
  living_street: "Rua",
  pedestrian: "Rua",
  house: "Endereço",
  building: "Endereço",
  yes: "Endereço"
};

function normaliza(r: any) {
  const [s, n, w, e] = (r.boundingbox || []).map(parseFloat);
  if ([s, n, w, e].some((v) => Number.isNaN(v))) return null;
  const lat = parseFloat(r.lat);
  const lon = parseFloat(r.lon);
  // Ponto ou rua muito pequena: abre uma margem para a câmera não ficar colada.
  const dLat = Math.max(MARGEM_MINIMA - (n - s) / 2, 0);
  const dLon = Math.max(MARGEM_MINIMA - (e - w) / 2, 0);
  return {
    ...r,
    rotulo: ROTULO_TIPO[r.type] || ROTULO_TIPO[r.addresstype] || "Lugar",
    boundingbox: [s - dLat, n + dLat, w - dLon, e + dLon],
    geojson: r.geojson || { type: "Point", coordinates: [lon, lat] }
  };
}

export function getNominatimSearch(search: string) {
  return searchAcion(true, async () => {
    const termo = search.trim();
    if (termo.length < BUSCA_MIN_CARACTERES) return [];
    const params = new URLSearchParams({
      q: termo,
      format: "jsonv2",
      addressdetails: "0",
      limit: String(BUSCA_LIMITE + 4),
      countrycodes: "br",
      viewbox: VIEWBOX_SP,
      bounded: "1",
      dedupe: "1",
      "accept-language": "pt-BR"
    });
    const resp = await fetch(`${NOMINATIM}?${params.toString()}`, {
      headers: { Accept: "application/json" }
    });
    if (!resp.ok) throw new Error(`Busca de endereço falhou (${resp.status})`);
    const dados: any[] = await resp.json();
    const vistos = new Set<string>();
    const saida: any[] = [];
    for (const r of dados) {
      const item = normaliza(r);
      if (!item) continue;
      const chave = `${item.display_name}|${item.rotulo}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      saida.push(item);
      if (saida.length >= BUSCA_LIMITE) break;
    }
    return saida;
  });
}
