import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { httpClient } from "../service/api";

const INSTITUTIONS_URL = `${import.meta.env.VITE_API_URL}/institutions`;

export const INSTITUTIONS_QUERY_KEY = ["institutions"];

export interface Institution {
  id: string;
  name: string;
  description?: string;
  type: string;
  contexts?: number;
  groups?: number;
  forms?: number;
  themes?: number;
}

/** Corpo aceito no POST/PUT. O `id` enviado no corpo é descartado pela API. */
export type InstitutionPayload = Omit<Institution, "id">;

export const EMPTY_INSTITUTION_FORM: InstitutionPayload = {
  name: "",
  description: "",
  type: "",
  contexts: 0,
  groups: 0,
  forms: 0,
  themes: 0,
};

/**
 * Todos os endpoints de instituição exigem a role ADMIN — inclusive a leitura.
 * Por isso a listagem é habilitada apenas para administradores (`enabled`) e
 * não faz retry: um 403 aqui é definitivo, não é falha transitória.
 */
export function GetAllInstitutions(enabled = true) {
  return useQuery<Institution[]>({
    queryKey: INSTITUTIONS_QUERY_KEY,
    queryFn: async () => {
      const response = await httpClient.get(INSTITUTIONS_URL);
      // A API lista um array puro; tolera-se também o formato paginado.
      return Array.isArray(response.data)
        ? response.data
        : (response.data?.items ?? []);
    },
    enabled,
    retry: false,
  });
}

export function useInstitutionMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: INSTITUTIONS_QUERY_KEY });

  const createInstitution = useMutation({
    mutationFn: async (payload: InstitutionPayload) => {
      const response = await httpClient.post(INSTITUTIONS_URL, payload);
      return response.data as Institution;
    },
    onSuccess: invalidate,
  });

  const updateInstitution = useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: InstitutionPayload & { id: string }) => {
      const response = await httpClient.put(
        `${INSTITUTIONS_URL}/${id}`,
        payload,
      );
      return response.data as Institution;
    },
    onSuccess: invalidate,
  });

  const deleteInstitution = useMutation({
    mutationFn: async (id: string) => {
      await httpClient.delete(`${INSTITUTIONS_URL}/${id}`);
      return id;
    },
    onSuccess: invalidate,
  });

  return { createInstitution, updateInstitution, deleteInstitution };
}
