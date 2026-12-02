/* eslint-disable @typescript-eslint/no-explicit-any */
import "../style.css";

import { FaEdit, FaInfoCircle, FaSearch, FaTimes, FaTrash } from "react-icons/fa";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Input, Modal, Select } from "antd";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useKc } from "../../../service/auth/useKc";
import { httpClient } from "../../../service/api";
import { Button } from "../../../components/ui/button";
import UserListPagination from "../../../components/ui/userList";
import { toast } from "../../../components/ui/toast/use-toast";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { GetDownloadFolders } from "../../../hooks/useDownloadBases";

interface Paginated<T> {
  currentPage: number;
  items: T[];
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

interface DownloadFolderRef {
  name: string;
}

interface Group {
  id: number;
  name: string;
  description: string;
  restrictionAreas: { id: string }[];
  downloadFolders?: DownloadFolderRef[];
  creation: string;
}

interface GroupUser {
  id: string;
  firstName: string;
  lastName: string;
}

interface RestrictionArea {
  id: string;
  name: string;
}

interface GroupDetail {
  id: string;
  name: string;
  description: string;
  creation: string;
  users: GroupUser[];
  restrictionAreas: RestrictionArea[];
  downloadFolders?: DownloadFolderRef[];
}

interface Context {
  id: string;
  title: string;
}

export default function Groups() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState(false);
  const { handleSubmit, control, setValue, watch } = useForm();
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [itemIdToDelete, setItemIdToDelete] = useState(null);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");

  const { hasResourceRole } = useKc();

  const getGroups = useQuery<Paginated<Group>>({
    queryKey: ["groups", { page, pageSize }],
    queryFn: async () => {
      const response = await httpClient.get(
        `${import.meta.env.VITE_API_URL}/management/account/group/IDESP`,
        {
          params: {
            search,
            page,
            max: pageSize,
          },
        },
      );
      return response.data;
    },
  });

  const getGroupDetail = useQuery<GroupDetail>({
    queryKey: ["group-detail", selectedGroupId],
    queryFn: async () => {
      const response = await httpClient.get(
        `${import.meta.env.VITE_API_URL}/management/account/group/IDESP/${selectedGroupId}`,
      );
      return response.data;
    },
    enabled: !!selectedGroupId && isDetailsOpen,
  });

  const getGroupContexts = useQuery<Context[]>({
    queryKey: ["group-contexts", selectedGroupId],
    queryFn: async () => {
      const response = await httpClient.get(
        `${import.meta.env.VITE_CONTEXT_URL}/api/contexto/${import.meta.env.VITE_CONTEXT_APPLICATION}/group/${selectedGroupId}`,
      );
      return response.data;
    },
    enabled: !!selectedGroupId && isDetailsOpen,
  });

  const getDownloadFolders = GetDownloadFolders();

  const id = watch("id");

  const onSubmit = async (data: any) => {
    const newDate = new Date().toISOString();
    const { restrictionAreaId, downloadFolderNames, ...rest } = data;
    const newData = {
      ...rest,
      date: newDate,
      sistema: "IDESP",
      restrictionAreas:
        restrictionAreaId?.map?.((id: string) => ({ id: id })) ?? [],
      downloadFolders:
        downloadFolderNames?.map?.((name: string) => ({ name })) ?? [],
    };

    if (editData) {
      try {
        await httpClient.put(
          `${import.meta.env.VITE_API_URL}/management/account/group/${id}`,
          newData,
        );
      } catch (error) {
        console.error(error);
      } finally {
        setIsModalOpen(false);
        setEditData(false);
        getGroups.refetch();
      }
    } else {
      try {
        await httpClient.post(
          `${import.meta.env.VITE_API_URL}/management/account/group`,
          newData,
        );
      } catch (error) {
        console.error(error);
      } finally {
        setIsModalOpen(false);
        getGroups.refetch();
      }
    }
  };

  const handleDeleteClick = (id: any) => {
    setIsModalDeleteOpen(true);
    setItemIdToDelete(id);
  };

  const handleCancelDelete = () => {
    setIsModalDeleteOpen(false);
  };

  const handleDelete = async (id: any) => {
    try {
      await httpClient.delete(
        `${import.meta.env.VITE_API_URL}/management/account/group/${id}`,
      );
      getGroups.refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Algo deu errado, tente novamente mais tarde",
        variant: "destructive",
      });
    }
    setIsModalDeleteOpen(false);
  };

  if (getGroups.isLoading) return <div>Carregando...</div>;

  const handleSearch = () => {
    setPage(0);
    getGroups.refetch();
  };

  const clearSearch = () => {
    setSearch("");
    getGroups.refetch();
  };

  return (
    hasResourceRole("I_CONTAS_GERENCIAR_GRUPOS") && (
      <div className="bg-Neutral-25 pt-4">
        <div>
          <div className="w-1/3">
            <div className="my-2 flex w-full gap-1">
              <div className="w-2 bg-Accent-300"></div>
              <div className="text-2xl text-Neutral-500">
                Gerenciamento de grupos
              </div>
            </div>
          </div>
          <div className="container mt-10 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
            <div className="py-4 ">
              <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                  <h1 className="text-base font-semibold leading-6 text-Neutral-500">
                    Tabela de Grupos
                  </h1>
                  <p className="mt-2 text-sm text-Neutral-500">
                    Lista de grupos, clique em editar para alterar os dados do
                    grupo.
                  </p>
                </div>
                <div className="mt-4 flex items-center sm:ml-16 sm:mt-0 sm:flex-none">
                  <Input
                    type="input"
                    placeholder="Pesquisar grupos"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="mr-2"
                  />

                  <Button
                    onClick={handleSearch}
                    className="flex h-10 items-center py-0"
                  >
                    <FaSearch />
                  </Button>
                  {search && (
                    <Button
                      onClick={clearSearch}
                      className="ml-1 mr-2 flex h-10 items-center py-0"
                    >
                      <FaTimes />
                    </Button>
                  )}
                  {hasResourceRole("I_CONTAS_ADICIONAR_GRUPO") && (
                    <Button
                      type="button"
                      className="ml-1 mr-2 flex h-10 items-center py-0"
                      onClick={() => setIsModalOpen(true)}
                    >
                      Adicionar grupo
                    </Button>
                  )}
                  <Modal
                    title="Novo grupo"
                    open={isModalOpen}
                    onOk={handleSubmit(onSubmit)}
                    onCancel={() => setIsModalOpen(false)}
                  >
                    <div>
                      <form>
                        <div className="flex flex-col gap-4">
                          <Controller
                            key={"name"}
                            name="name"
                            control={control}
                            render={({ field }) => (
                              <Input placeholder="Nome" {...field} />
                            )}
                          />
                          <Controller
                            key={"description"}
                            name="description"
                            control={control}
                            render={({ field }) => (
                              <Input placeholder="Descrição" {...field} />
                            )}
                          />
                          <Controller
                            key={"downloadFolderNames"}
                            name="downloadFolderNames"
                            control={control}
                            render={({ field }) => (
                              <Select
                                {...field}
                                mode="multiple"
                                className="w-full"
                                placeholder="Selecione diretório(s) para acesso às bases IGC"
                                showSearch
                                filterOption={(input, option) =>
                                  (option?.label ?? "")
                                    .toString()
                                    .toLowerCase()
                                    .includes(input.toLowerCase())
                                }
                                onChange={(value) =>
                                  setValue("downloadFolderNames", value)
                                }
                                options={getDownloadFolders.data?.map(
                                  (folder) => ({
                                    label: folder.name,
                                    value: folder.name,
                                  }),
                                )}
                              />
                            )}
                          />
                        </div>
                      </form>
                    </div>
                  </Modal>
                </div>
              </div>
              <div className="mt-8 flow-root">
                <div className="-mx-4 -my-2 sm:-mx-6 lg:-mx-8">
                  <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead>
                        <tr>
                          <th
                            scope="col"
                            className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0"
                          >
                            Grupos
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Descrição
                          </th>
                          {/* <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Permissões
                          </th> */}
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Pastas de download
                          </th>
                          {/* Área de restrição intencionalmente sem <td> correspondente — coluna já existia assim antes desta mudança. */}
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Área de restrição
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Data
                          </th>
                          <th
                            scope="col"
                            className="relative py-3.5 pl-3 pr-4 sm:pr-0"
                          >
                            <span className="sr-only">Editar</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {getGroups.data?.items?.map((group) => (
                          <tr key={group.id}>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-Neutral-500">
                              {group.name}
                            </td>
                            <td className="px-3 py-4 text-sm text-Neutral-500">
                              {group.description}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-Neutral-500">
                              {group.downloadFolders?.map((folder) => (
                                <div key={folder.name}>{folder.name}</div>
                              ))}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-Neutral-500">
                              {new Date(group?.creation).toLocaleDateString()}{" "}
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                              <div className="flex w-full items-center justify-end gap-3">
                                <Button
                                  variant={"secondary"}
                                  className="h-9 gap-4 text-sm"
                                  onClick={() => {
                                    setSelectedGroupId(String(group.id));
                                    setIsDetailsOpen(true);
                                  }}
                                >
                                  Detalhes <FaInfoCircle />
                                </Button>
                                {hasResourceRole("I_CONTAS_EDITAR_GRUPO") && (
                                  <Button
                                    variant={"secondary"}
                                    className="h-9 gap-4 text-sm"
                                    onClick={() => {
                                      setEditData(true);
                                      setValue("id", group.id);
                                      setValue("name", group.name);
                                      setValue(
                                        "description",
                                        group.description,
                                      );
                                      setValue(
                                        "restrictionAreaId",
                                        group.restrictionAreas.map(
                                          (area) => area.id,
                                        ),
                                      );
                                      setValue(
                                        "downloadFolderNames",
                                        group.downloadFolders?.map(
                                          (folder) => folder.name,
                                        ) ?? [],
                                      );
                                      setIsModalOpen(true);
                                    }}
                                  >
                                    Editar grupo <FaEdit />
                                  </Button>
                                )}
                                {hasResourceRole("I_CONTAS_EXCLUIR_GRUPO") && (
                                  <Button
                                    onClick={() => handleDeleteClick(group.id)}
                                    className="h-9 gap-4 bg-[#7E0000] text-sm hover:bg-[#692020]"
                                  >
                                    Excluir grupo <FaTrash />
                                  </Button>
                                )}

                                <ConfirmDialog
                                  open={isModalDeleteOpen}
                                  onOpenChange={setIsModalDeleteOpen}
                                  title="Confirmar ação"
                                  description={`Você tem certeza que deseja excluir esse grupo?`}
                                  onConfirm={() => handleDelete(itemIdToDelete)}
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Detalhes do grupo</DialogTitle>
              </DialogHeader>
              {getGroupDetail.isLoading ? (
                <div>Carregando...</div>
              ) : (
                <div className="space-y-4 text-sm text-Neutral-500">
                  <div>
                    <span className="font-semibold">Nome:</span>{" "}
                    {getGroupDetail.data?.name}
                  </div>
                  <div>
                    <span className="font-semibold">Descrição:</span>{" "}
                    {getGroupDetail.data?.description}
                  </div>
                  <div>
                    <span className="font-semibold">Data de criação:</span>{" "}
                    {getGroupDetail.data?.creation &&
                      new Date(
                        getGroupDetail.data.creation,
                      ).toLocaleDateString()}
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <span className="mb-2 block font-semibold">
                        Usuários:
                      </span>
                      <div className="h-32 w-full overflow-y-auto rounded border-2 px-4 py-2">
                        {getGroupDetail.data?.users?.map((user) => (
                          <div
                            key={user.id}
                            className="border-b py-1 last:border-b-0"
                          >
                            {user.firstName} {user.lastName}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1">
                      <span className="mb-2 block font-semibold">
                        Áreas de restrição:
                      </span>
                      <div className="h-32 w-full overflow-y-auto rounded border-2 px-4 py-2">
                        {getGroupDetail.data?.restrictionAreas?.map((area) => (
                          <div
                            key={area.id}
                            className="border-b py-1 last:border-b-0"
                          >
                            {area.name}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1">
                      <span className="mb-2 block font-semibold">
                        Pastas de download:
                      </span>
                      <div className="h-32 w-full overflow-y-auto rounded border-2 px-4 py-2">
                        {getGroupDetail.data?.downloadFolders?.map(
                          (folder) => (
                            <div
                              key={folder.name}
                              className="border-b py-1 last:border-b-0"
                            >
                              {folder.name}
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="mb-2 block font-semibold">Contextos:</span>
                    <div className="h-32 w-full overflow-y-auto rounded border-2 px-4 py-2">
                      {getGroupContexts.isLoading ? (
                        <span className="text-gray-400">Carregando...</span>
                      ) : (
                        getGroupContexts.data?.map((ctx) => (
                          <div
                            key={ctx.id}
                            className="border-b py-1 last:border-b-0"
                          >
                            {ctx.title}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  Fechar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <UserListPagination
            currentPage={page}
            totalPages={getGroups.data?.totalPages ?? 1}
            onPageChange={setPage}
          />
          <div className="text-xs italic text-Neutral-500">
            * As opções de serviço são exibidas de acordo com as permissões do usuário
          </div>
        </div>
      </div>
    )
  );
}
