/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Snapshot do estado de trabalho do contexto (camadas adicionadas/removidas,
 * visibilidade, extent etc.) usado quando o usuário sai temporariamente do
 * mapa — ex.: para responder um formulário — e retorna. Sem isso, o retorno
 * recarrega o contexto salvo no backend e todo o trabalho não salvo é perdido.
 *
 * O snapshot é gravado em sessionStorage (por aba), guarda o contexto de
 * origem e é consumido (removido) na primeira restauração.
 */
const WORKING_CONTEXT_KEY = "viewer-working-context";

export function saveWorkingContext(
  contexto: string | null,
  state: Record<string, any>,
) {
  try {
    sessionStorage.setItem(
      WORKING_CONTEXT_KEY,
      JSON.stringify({ contexto: contexto ?? "", state }),
    );
  } catch {
    // Quota excedida ou estado não serializável: segue sem snapshot.
  }
}

export function clearWorkingContext() {
  try {
    sessionStorage.removeItem(WORKING_CONTEXT_KEY);
  } catch {
    /* indisponível: nada a limpar */
  }
}

export function takeWorkingContext(
  contexto: string | null,
): Record<string, any> | null {
  try {
    const raw = sessionStorage.getItem(WORKING_CONTEXT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (parsed?.contexto !== (contexto ?? "")) return null;

    sessionStorage.removeItem(WORKING_CONTEXT_KEY);
    return parsed.state ?? null;
  } catch {
    return null;
  }
}
