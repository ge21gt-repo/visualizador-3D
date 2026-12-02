/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useMemo } from "react";
import { CONTEXT_URL } from "../../components/ui/side-bar/actions/save-context";
import { toast } from "../../components/ui/toast/use-toast";
import { httpClient } from "../api";
import { CompatClient, Stomp } from "@stomp/stompjs";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { create } from "zustand";
import { promiseAllSettled } from "../../utils/cn";

export type DialogType = {
  id: string;
  title: string;
  description: string;
  numLikes: number;
  numDislikes: number;
  geoJson: string;
  contextId: string;
  lastModification: string;
  autor?: string;
  email?: string;
  createdBy: string;
  creation: string;
};

export function useQueryVariables(name: string) {
  const location = useLocation();
  return useMemo(
    () => new URLSearchParams(location.search).get(name) ?? "",
    [location.search, name],
  );
}

const [_, wsUrl] = CONTEXT_URL.split("://");
const client = Stomp.client(`ws://${wsUrl}/api/dialogs`);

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

export function useWsDialogs(service: { url: string; id: string }) {
  const { getConnection, connection } = useWs();
  useEffect(() => {
    if (!connection) getConnection();
  }, [connection]);

  const contexto = service.id;

  const client = useQueryClient();

  useEffect(() => {
    if (connection) {
      try {
        connection.subscribe(`/sync/${contexto}/dialogs`, (message) => {
          toast({
            title: "Diálogo atualizado:",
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
          connection.unsubscribe(`/sync/${contexto}/dialogs`);
        } catch (error) {
          /* */
        }
      };
    }
  }, [client, connection, contexto]);
}

async function getDialogById(dialogId: string | null) {
  if (!dialogId) return null;
  const { data } = await httpClient.get(
    `${CONTEXT_URL}/api/dialog/${dialogId}`,
  );
  return data;
}

async function getDialogByContextId(url: string | null) {
  if (!url) return null;
  const { data } = await httpClient.get(url);
  return data;
}
async function getAllDialogsByServices(services: { url: string | null }[]): any {
  return (await promiseAllSettled(
    ...(services!.map((s) => getDialogByContextId(s.url)))
  ))
}
async function saveDialog(dialog: DialogType) {
  const { data } = await httpClient.post(`${CONTEXT_URL}/api/dialog`, dialog);
  return data;
}
async function deleteDialog(dialogId: string) {
  const { data } = await httpClient.delete(
    `${CONTEXT_URL}/api/dialog/${dialogId}`,
  );
  return data;
}

export async function GetComment(dialogId: string) {
  const { data } = await httpClient.get(
    `${CONTEXT_URL}/api/comment/dialog/${dialogId}`,
  );
  return data;
}

export function GetDialog(dialogId: string | null) {
  const query = useQuery({
    queryKey: ["dialog-by-id", dialogId],
    queryFn: async () => await getDialogById(dialogId),
  });
  return query;
}

export function GetDialogsByContext(service: any | null) {
  const query = useQuery({
    queryKey: ["dialogs-by-context", service],
    queryFn: async () => await getDialogByContextId(service.url),
  });
  return query;
}

export function GetDialogsByServices(services: { url: string | null }[]) {
  return useQuery({
    queryKey: ["dialogs-by-services", services],
    enabled: !!services && services.length > 0,
    queryFn: async () => await getAllDialogsByServices(services),

  });
}

export function CreateSaveDialog() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["save-dialog"],
    mutationFn: async (dialog: DialogType) => await saveDialog(dialog),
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
export function DeleteDialog() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["delete-dialog"],
    mutationFn: async (dialogId: string) => await deleteDialog(dialogId),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao deletar o diálogo",
        duration: 1000,
      });
    },
  });
}

export function EditDialog() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["edit-dialog"],
    mutationFn: async (dialog: DialogType) =>
      await httpClient.put(`${CONTEXT_URL}/api/dialog/${dialog.id}`, dialog),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao editar o diálogo",
        duration: 1000,
      });
    },
  });
}

export function GetCommentByDialog(dialogId: string) {
  const query = useQuery({
    queryKey: ["comment-by-dialog", dialogId],
    queryFn: async () => await GetComment(dialogId),
  });
  return query;
}

export function PostLikeDialog() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["like-dialog"],
    mutationFn: async (dialogId: string) =>
      await httpClient.post(`${CONTEXT_URL}/api/like/dialog/${dialogId}`),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao salvar o like",
        duration: 1000,
      });
    },
  });
}

export function PostDislikeDialog() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["dislike-dialog"],
    mutationFn: async (dialogId: string) =>
      await httpClient.post(
        `${CONTEXT_URL}/api/like/dialog/${dialogId}/dislike`,
      ),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao salvar o dislike",
        duration: 1000,
      });
    },
  });
}

export function GetLikeDialog(dialogId: string) {
  const query = useQuery({
    queryKey: ["like-dialog"],
    queryFn: async () =>
      await httpClient.get(`${CONTEXT_URL}/api/like/dialog/${dialogId}`),
  });
  return query;
}

export function GetDislikeDialog(dialogId: string) {
  const query = useQuery({
    queryKey: ["dislike-dialog"],
    queryFn: async () =>
      await httpClient.get(
        `${CONTEXT_URL}/api/like/dialog/${dialogId}/dislike`,
      ),
  });
  return query;
}

export function PostComment() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["comment-dialog"],
    mutationFn: async (comment: any) =>
      await httpClient.post(`${CONTEXT_URL}/api/comment/`, comment),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao salvar o comentário",
        duration: 1000,
      });
    },
  });
}

export function DeleteComment() {
  const client = useQueryClient();

  return useMutation({
    mutationKey: ["delete-comment"],
    mutationFn: async (commentId: string) =>
      await httpClient.delete(`${CONTEXT_URL}/api/comment/${commentId}`),
    onSuccess() {
      client.invalidateQueries();
    },
    onError() {
      toast({
        title: "Error",
        description: "Houve um erro ao deletar o comentário",
        duration: 1000,
      });
    },
  });
}
