/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo } from "react";
import { toast } from "../../components/ui/toast/use-toast";
import { httpClient } from "../api";
import { CompatClient, Stomp } from "@stomp/stompjs";
import { PainelService } from "../../components/layer-painel/hook";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormContext } from "react-hook-form";
import { promiseAllSettled } from "../../utils/cn";
import { create } from "zustand";

export const APPLICATION = import.meta.env.VITE_CONTEXT_APPLICATION;
export const CONTEXT_URL = import.meta.env.VITE_CONTEXT_URL;

export type AnnotationType = {
  id: string;
  title: string;
  description: string;
  geoJson: string;
  contextId: string;
  lastModification: string;
  creation: string;
  createdBy: string;
  changedBy: string;
};

export function useQueryVariables(name: string) {
  const location = useLocation();
  return useMemo(
    () => new URLSearchParams(location.search).get(name) ?? "",
    [location.search, name],
  );
}

const [_, wsUrl] = CONTEXT_URL.split("://");
const client = Stomp.client(`ws://${wsUrl}/api/annotations`);

function createWsConnection(): Promise<CompatClient> {
  return new Promise((resolve) => {
    if (!client.connected)
      client.connect({}, () => {
        resolve(client);
      });
    else resolve(client);
  });
}

const useWs = create<{
  connection: CompatClient | null;
  getConnection: () => Promise<CompatClient>;
}>((set, get) => ({
  connection: null as CompatClient | null,
  getConnection: async () => {
    const old = get().connection;
    if (old) return old;
    const connection = await createWsConnection();
    set({ connection });
    return connection;
  },
}));

export function useWsAnnotations(service: { url: string; id: string }) {
  const { getConnection, connection } = useWs();
  useEffect(() => {
    if (!connection) getConnection();
  }, [connection]);

  const contexto = service.id;

  const client = useQueryClient();

  useEffect(() => {
    if (connection) {
      try {
        connection.subscribe(`/sync/${contexto}/annotations`, (message) => {
          toast({
            title: "Anotação atualizada:",
            description: message.body,
            duration: 5000,
          });
          client.invalidateQueries();
        });
      } catch (error) {
        /* */
      }
      return () => {
        try {
          connection.unsubscribe(`/sync/${contexto}/annotations`);
        } catch (error) {
          /* */
        }
      };
    }
  }, [client, connection, contexto]);
}
export async function getAnnotations(url: string | null) {
  if (!url) return;
  const { data } = await httpClient.get(
    url,
    // `${CONTEXT_URL}/api/annotations/by-context/${contexto}`
  );
  return data;
}
async function getAnnotationById(annotationId: string | null) {
  if (!annotationId) return null;
  const { data } = await httpClient.get(
    `${CONTEXT_URL}/api/annotations/by-id/${annotationId}`,
  );
  return data;
}
async function saveAnnotation(annotation: AnnotationType) {
  const { data } = await httpClient.post(
    `${CONTEXT_URL}/api/annotations/${APPLICATION}`,
    annotation,
  );
  return data;
}
async function deleteAnnotation(annotationId: string) {
  const { data } = await httpClient.delete(
    `${CONTEXT_URL}/api/annotations/${annotationId}`,
  );
  return data;
}
export function GetAnnotationsByContexts(
  contextos: { id: string; url: string }[],
) {
  const query = useQuery({
    queryKey: ["annotations-by-contexts", contextos],
    queryFn: async () =>
      (
        await promiseAllSettled(
          ...(contextos.map((contexto) => getAnnotations(contexto.url)) as any),
        )
      )
        .flat()
        .filter(Boolean) as unknown as AnnotationType[],
  });
  return query;
}
export function useDefaultLayerFolder() {
  const form = useFormContext();
  const contextoId = useQueryVariables("contexto");

  const painelService = useMemo(
    () => new PainelService({ form }),
    [form.watch()],
  );

  const contexto = useMemo(
    () => ({
      id: contextoId!,
      url: `${CONTEXT_URL}/api/annotations/by-context/${contextoId}`,
    }),
    [contextoId],
  );

  const verifyFolder = useCallback(() => {
    if (!painelService.getLayerById(contexto.id)) {
      painelService.addNewLayer({
        type: "annotations",
        id: contexto.id,
        name: "Anotações: " + contexto.id,
        url: contexto.url,
      });
    }
    if (!painelService.getLayerById("dialogs" + contexto.id)) {
      painelService.addNewLayer({
        type: "dialogs",
        id: "dialogs" + contexto.id,
        name: "Diálogos: " + contexto.id,
        url: `${CONTEXT_URL}/api/dialog/context/${contexto.id}`,
      });
    }
  }, [contexto.id, contexto.url, painelService]);

  useEffect(() => {
    if (contextoId) verifyFolder();
  }, [contextoId, verifyFolder]);
}
export function GetAnnotations(contexto: { id: string; url: string }) {
  const query = useQuery({
    queryKey: ["annotations", contexto.id],
    queryFn: async () => await getAnnotations(contexto.url),
    refetchOnMount: false,
    refetchIntervalInBackground: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    networkMode: "online",
  });
  return query;
}
export function GetAnnotationById(annotationId: string | null) {
  return useQuery({
    queryKey: ["annotation-by-id", annotationId],
    queryFn: async () => await getAnnotationById(annotationId),
    retry: false,
    refetchOnMount: false,
    refetchIntervalInBackground: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    networkMode: "online",
  });
}
export function CreateSaveAnnotation() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["save-annotation"],
    mutationFn: async (annotation: AnnotationType) =>
      await saveAnnotation(annotation),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao salvar a anotação",
        duration: 1000,
      });
    },
  });
}
export function DeleteAnnotation() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["delete-annotation"],
    mutationFn: async (annotationId: string) =>
      await deleteAnnotation(annotationId),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao salvar a anotação",
        duration: 1000,
      });
    },
  });
}
