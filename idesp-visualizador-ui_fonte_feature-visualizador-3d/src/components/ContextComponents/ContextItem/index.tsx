/* eslint-disable @typescript-eslint/no-explicit-any */
import { StarFilled, StarOutlined } from "@ant-design/icons";
import { Button, Input, Modal } from "antd";
import { useCallback, useEffect, useState } from "react";
import { RiDeleteBinLine } from "react-icons/ri";
import { Label } from "@radix-ui/react-label";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm
} from "react-hook-form";
import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { uriBuilderByLocation } from "../../../utils/cn";
import { httpClient } from "../../../service/api";
import { useKc } from "../../../service/auth/useKc";
import { GroupEntity, GroupPermission, Permission } from "./permission";
import { ConfirmDialog } from "../../ConfirmDialog";
import ConfigSVG from "../../../assets/config.svg";
import { useContextId } from "./useContextId";
import { clearWorkingContext } from "../../../service/context-map/working-state";

type ContextProps = {
  id?: string;
  context?: string;
  title?: string;
  color?: string;
  description?: string;
  groups?: GroupPermission[];
  def?: boolean;
  favorite?: boolean;
};

export const APPLICATION = import.meta.env.VITE_CONTEXT_APPLICATION;
export const CONTEXT_URL = import.meta.env.VITE_CONTEXT_URL;

export type ContextItemProps = {
  idContext: string;
  context?: ContextProps;
  onClick?: (context: unknown) => void;
  queryClient: QueryClient;
};

interface FormState {
  title?: string;
  description?: string;
  color?: string;
  def?: boolean;
  groups?: GroupPermission[];
}

export const ContextItem: React.FC<ContextItemProps> = ({
  idContext,
  context,
  queryClient,
}) => {
  const { isAuthenticaded, hasResourceRole } = useKc();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  
  // Estado local para controlar o favorito
  const [isFavorite, setIsFavorite] = useState(context?.favorite || false);
  
  const form = useForm<FormState>();
  const { setContextId } = useContextId();
  const { handleSubmit, control, setValue } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "groups",
    keyName: "id"
  });

  // Sincroniza o estado local com o contexto quando ele muda
  useEffect(() => {
    setIsFavorite(context?.favorite || false);
  }, [context?.favorite]);

  const { mutate: toggleFavoriteMutation, isPending: isToggleFavoritePending } = useMutation({
    mutationFn: async ({ isFavorite }: { isFavorite: boolean }) => {
      await httpClient.post(
        `${CONTEXT_URL}/api/contexto/${APPLICATION}/${idContext}/favorite/${isFavorite}`
      );
      return isFavorite;
    },
    onMutate: async ({ isFavorite: newFavoriteState }) => {
      // Atualiza o estado local imediatamente (optimistic update)
      setIsFavorite(newFavoriteState);
      
      // Cancela qualquer query em andamento
      await queryClient.cancelQueries({ queryKey: ["contexts"] });
      
      // Salva o valor anterior
      const previousContexts = queryClient.getQueryData(["contexts"]);
      
      return { previousContexts };
    },
    onSuccess: (newFavoriteState) => {
      console.log("Mutação bem-sucedida! Novo estado:", newFavoriteState);
      
      // Invalida e refaz as queries
      queryClient.invalidateQueries({ queryKey: ["contexts"] });
      queryClient.invalidateQueries({ queryKey: ["contexto"] });
      queryClient.invalidateQueries({ queryKey: ["context"] });
    },
    onError: (error, variables, context) => {
      console.error("Erro ao atualizar favorito:", error);
      
      // Reverte o estado local em caso de erro
      setIsFavorite(!variables.isFavorite);
      
      // Restaura o cache anterior
      if (context?.previousContexts) {
        queryClient.setQueryData(["contexts"], context.previousContexts);
      }
    }
  });

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["context"] });
  }, [isModalOpen, queryClient]);

  const { data: groups } = useQuery({
    queryKey: ["grupos", { isAuthenticaded }],
    queryFn: async () => {
      const groupSource = APPLICATION === "ge21-simm" ? "SIMM" : "IDESP";
      const response = await httpClient.get(`${import.meta.env.VITE_API_URL}/management/account/group/${groupSource}?page=0&max=1000`);
      return response.data.items;
    },
  });

  const useDeleteContext = (idContext: string) => {
    return useMutation({
      mutationFn: async () => {
        await httpClient.delete(`${CONTEXT_URL}/api/contexto/${idContext}`, {});
      },
      onSuccess: () => {
        setIsModalDeleteOpen(false);
        queryClient.invalidateQueries({ queryKey: ["contexts"] });
      },
    });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleDeleteClick = () => {
    setIsModalDeleteOpen(true);
  };

  const { mutate } = useDeleteContext(idContext);

  const handleDelete = async () => {
    mutate();
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Evita múltiplos cliques enquanto a requisição está em andamento
    if (isToggleFavoritePending) return;
    
    const newFavoriteState = !isFavorite;
    toggleFavoriteMutation({ isFavorite: newFavoriteState });
  };

  const onSubmit = async (data: ContextProps) => {
    const update = {
      title: data.title,
      color: data.color,
      description: data.description,
      application: APPLICATION,
      changedBy: "string",
      groups:
        data.groups
          ?.filter((g) => g?.groupId)
          .map((g) => ({
            groupId: g.groupId,
            groupName:
              g.groupName ??
              groups?.find((item: GroupEntity) => item.id === g.groupId)?.name,
            canEdit: g.canEdit ?? false,
            canView: g.canView ?? false,
          })) ?? [],
      def: data.def ?? false,
    };
    try {
      await httpClient.put(
        `${CONTEXT_URL}/api/contexto/${APPLICATION}/${idContext}`,
        {
          ...update,
        }
      );
    } catch (error) {
      console.log("error", error);

      /*
      const httpStatus = (error as any)?.response?.status;
      if (httpStatus === 400) {
        await httpClient.post(`${CONTEXT_URL}/api/sync/group`);
        await httpClient.put(
          `${CONTEXT_URL}/api/contexto/${APPLICATION}/${idContext}`,
          {
            ...update,
          }
        );
      }
      */
    } finally {
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["contexto", idContext] });
    }
  };

  const navigate = useNavigate();
  const location = useLocation();

  const openMap = useCallback(() => {
    // Abrir um contexto pela lista é uma ação explícita de carregar o
    // contexto salvo: descarta qualquer estado de trabalho pendente.
    clearWorkingContext();
    setContextId((context as { id: string }).id);
    navigate(
      uriBuilderByLocation(
        location,
        {
          contexto: (context as { id: string }).id,
        },
        import.meta.env.VITE_CONTEXT_MAP,
      ),
    );
  }, [context, location, navigate, setContextId]);

  return (
    <FormProvider {...form}>
      <div
        key={idContext}
        style={{ backgroundColor: context?.color }}
        className="relative flex min-h-40 flex-col justify-between border-2 shadow-md transition-all duration-500 ease-in-out hover:shadow-gray-600"
      >
        <div
          className="flex h-full cursor-pointer flex-col gap-6 p-4"
          onClick={openMap}
        >
          <div>
            <div className="text-center text-lg font-semibold text-shadow">
              {context?.title}
            </div>
            <div className="text-center text-base text-shadow">
              {context?.description}
            </div>
          </div>
        </div>
        <Modal
          title="Editar propriedades do mapa"
          open={isModalOpen}
          onCancel={handleCancel}
          footer={[
            <Button key="cancel" onClick={handleCancel}>
              Fechar
            </Button>,
            <Button
              key="submit"
              type="primary"
              onClick={handleSubmit(onSubmit)}
            >
              Salvar
            </Button>,
          ]}
        >
          <form action="">
            <div className="flex flex-col gap-4">
              <div className="">
                <label htmlFor="name">Nome</label>
                <Controller
                  key={"title"}
                  name="title"
                  control={control}
                  render={({ field }) => (
                    <Input placeholder="Nome" {...field} />
                  )}
                />
              </div>
              <div>
                <Label htmlFor="">Descrição</Label>
                <Controller
                  key={"description"}
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <Input placeholder="Descrição" {...field} />
                  )}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold">Permissões de grupo</p>
                <hr className="border-1" />
              </div>
              {fields.map((field, index) => (
                <Permission
                  onAdd={append}
                  onRemove={remove}
                  key={`${fields.length}-${index}-${field.id}`}
                  index={index}
                  groups={groups}
                />
              ))}
              <Permission groups={groups} onAdd={append} />

              <div className="flex flex-col">
                <p>Alterar cor do contexto</p>

                <Controller
                  key={"color"}
                  name="color"
                  control={control}
                  render={({ field }) => <input type="color" {...field} />}
                />
              </div>
            </div>
          </form>
        </Modal>
        <div className="absolute bottom-0 right-0 flex items-end justify-end">
          <div className="flex gap-3 bg-[#E9E6DD] p-2">
            {hasResourceRole("I_CONTEXTOS_EXCLUIR_CONTEXTO") && (
              <button
                title="Excluir contexto"
                className="hover:scale-110"
                onClick={handleDeleteClick}
              >
                <RiDeleteBinLine size={20} />
              </button>
            )}

            <ConfirmDialog
              open={isModalDeleteOpen}
              onOpenChange={setIsModalDeleteOpen}
              title="Confirmar ação"
              description="Tem certeza que deseja excluir esse contexto?"
              onConfirm={handleDelete}
            />
            {hasResourceRole("I_CONTEXTOS_EDITAR_PROPRIEDADES_DO_MAPA") && (
              <button
                title="Editar propriedades do mapa"
                className="hover:scale-110"
                onClick={() => {
                  setIsModalOpen(true);
                  setValue("title", context?.title);
                  setValue("description", context?.description);
                  setValue("color", context?.color);
                  setValue(
                    "groups",
                    context?.groups?.map((g: any) => ({
                      groupId: g.groupId ?? g.group?.id,
                      groupName: g.groupName ?? g.group?.name,
                      canEdit: g.canEdit,
                      canView: g.canView,
                    }))
                  );
                  setValue("def", context?.def);
                }}
              >
                <img src={ConfigSVG} alt="" />
              </button>
            )}
            {hasResourceRole("I_CONTEXTOS_FAVORITAR_CONTEXTO") && (
              <button
                title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                className={`cursor-pointer hover:scale-110 ${isToggleFavoritePending ? 'opacity-50' : ''}`}
                onClick={handleFavoriteClick}
                disabled={isToggleFavoritePending}
              >
                {isFavorite ? (
                  <StarFilled className="text-yellow-500" width={35} height={35} />
                ) : (
                  <StarOutlined className="text-gray-400 hover:text-yellow-500" width={35} height={35} />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </FormProvider>                          
  );
}