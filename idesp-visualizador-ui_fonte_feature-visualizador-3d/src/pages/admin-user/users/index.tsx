import "../style.css";
import { Link } from "react-router-dom";
import { FaEdit, FaSearch, FaTimes, FaUsers } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import "./users.css";
import { useKc } from "../../../service/auth/useKc";
import { BASE_PATH } from "../../../constants/base-path";
import { httpClient } from "../../../service/api";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import UserListPagination from "../../../components/ui/userList";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { toast } from "../../../components/ui/toast/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";

function GroupsCell({
  groups,
  userName,
}: {
  groups: { id: string; name: string }[];
  userName: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Ordena alfabeticamente (pt-BR, insensível a maiúsculas e acentos).
  const sortedGroups = useMemo(
    () =>
      [...(groups ?? [])].sort((a, b) =>
        (a?.name ?? "").localeCompare(b?.name ?? "", "pt-BR", {
          sensitivity: "base",
        }),
      ),
    [groups],
  );

  // Filtra em tempo real conforme o usuário digita.
  const filteredGroups = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return sortedGroups;
    return sortedGroups.filter((g) =>
      (g?.name ?? "").toLowerCase().includes(term),
    );
  }, [sortedGroups, search]);

  if (!groups || groups.length === 0) {
    return <span className="text-Neutral-400">—</span>;
  }

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="secondary"
          className="flex h-9 cursor-pointer items-center gap-2 px-3 py-0 text-sm"
        >
          <FaUsers />
          Ver grupos ({groups.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Grupos {userName ? `de ${userName}` : ""}
            <span className="ml-2 text-sm font-normal text-Neutral-500">
              ({search ? `${filteredGroups.length} de ${groups.length}` : groups.length})
            </span>
          </DialogTitle>
        </DialogHeader>
        <div className="relative">
          <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-Neutral-400" />
          <Input
            type="text"
            placeholder="Pesquisar grupo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            autoFocus
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto pr-2">
          {filteredGroups.length === 0 ? (
            <p className="py-4 text-center text-sm text-Neutral-500">
              Nenhum grupo encontrado.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredGroups.map((group) => (
                <li
                  key={group.id}
                  className="py-2 text-sm text-Neutral-500"
                >
                  {group.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Users() {
  const { hasResourceRole } = useKc();
  const [page, setPage] = useState(0);

  const [pageSize] = useState(10);
  const [system, setSystem] = useState(false);
  const [search, setSearch] = useState("");
  // Termo efetivamente pesquisado (aplicado ao clicar no botão de busca).
  const [appliedSearch, setAppliedSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{
    id: string;
    action: "vinculate" | "desvinculate";
  } | null>(null);

  const { data: users, refetch } = useQuery({
    queryKey: ["users", page, pageSize, system, appliedSearch],
    queryFn: async () => {
      const response = await httpClient.get(
        `${import.meta.env.VITE_API_URL}/management/account/user`,
        {
          params: {
            page,
            max: pageSize,
            system: system,
            ...(appliedSearch ? { search: appliedSearch } : {}),
          },
        }
      );

      return response.data;
    },
  });

  const totalPages = users?.totalPages ?? 1;

  const handleSearch = () => {
    setPage(0);
    setAppliedSearch(search);
  };

  const clearSearch = () => {
    setSearch("");
    setAppliedSearch("");
    setPage(0);
  };

  const handleSystemChange = (checked: boolean) => {
    setPage(0);
    setSystem(checked);
  };

  const confirmUserLink = async () => {
    if (!selectedUser) return;

    try {
      await httpClient.patch(
        `${import.meta.env.VITE_API_URL}/management/account/user/IDESP/${selectedUser.id}/${selectedUser.action}`
      );
      toast({
        variant: "default",
        title: `Usuário ${selectedUser.action === "vinculate" ? "vinculado" : "desvinculado"} com sucesso!`,
        duration: 3000,
      });
      refetch();
    } catch (error) {
      console.error(error);
      toast({
        title: `Erro ao ${selectedUser.action === "vinculate" ? "vincular" : "desvincular"} usuário.`,
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleUserLink = (
    userId: string,
    action: "vinculate" | "desvinculate"
  ) => {
    setSelectedUser({ id: userId, action });
    setDialogOpen(true);
  };

  const displayedUsers = users?.items;

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  return (
    hasResourceRole("I_CONTAS_GERENCIAR_USUARIOS") && (
      <div className="bg-Neutral-25 pt-4">
        <div>
          <div className="w-1/3">
            <div className="my-2 flex w-full gap-1">
              <div className="w-2 bg-Accent-300"></div>
              <div className="text-2xl text-Neutral-500">
                Gerenciamento de usuários
              </div>
            </div>
          </div>
          <div className="container mt-10 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
            <div className="py-4 ">
              <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                  <h1 className="text-base font-semibold leading-6 text-Neutral-500">
                    Tabela de Usuários
                  </h1>
                  <p className="mt-2 text-sm text-Neutral-500">
                    Lista de usuários, clique em editar para alterar os dados do
                    usuário.
                  </p>
                </div>
                <div></div>
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                  <div className="flex items-center">
                    <Input
                      type="input"
                      placeholder="Pesquisar usuários"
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
                  </div>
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
                            Identificador
                          </th>
                          <th
                            scope="col"
                            className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0"
                          >
                            Nome
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Email
                          </th>

                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Grupos
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Perfil
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900 "
                          >
                            <div className="flex items-center justify-end">
                              <Switch.Root
                                className="SwitchRoot"
                                id="airplane-mode"
                                checked={system}
                                onCheckedChange={handleSystemChange}
                              >
                                <Switch.Thumb className="SwitchThumb" />
                              </Switch.Root>
                              <label className="ml-3 text-sm">
                                <span className="font-medium text-gray-900">
                                  Usuário Vinculado
                                </span>{" "}
                              </label>
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {displayedUsers?.map((person) => (
                          <tr key={person.email}>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-Neutral-500 sm:pl-0">
                              {person.userName}
                            </td>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-Neutral-500 sm:pl-0">
                              {person.firstName + ' ' + person.lastName}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-Neutral-500">
                              {person.email}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-Neutral-500">
                              <GroupsCell
                                groups={person.groups}
                                userName={person.userName}
                              />
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-Neutral-500">
                              {person.roles
                                .filter(
                                  (role) =>
                                    role.name === "GESTOR" ||
                                    role.name === "EDITOR" ||
                                    role.name === "PUBLICADOR" ||
                                    role.name === "VISUALIZADOR"
                                )
                                .map((role) => (
                                  <div key={role.id}>{role.name}</div>
                                ))}
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                              <div className="flex w-full items-center justify-end gap-3">
                                {hasResourceRole("I_CONTAS_EDITAR_USUARIO") && (
                                  <Button
                                    asChild={person.canEdit}
                                    variant={"secondary"}
                                    className="mt-2 gap-4 text-sm"
                                    disabled={!person.canEdit}
                                  >
                                    {person.canEdit ? (
                                      <Link to={`${BASE_PATH}/user/roles/${person.id}`}>
                                        Editar usuário <FaEdit />
                                      </Link>
                                      ) : (
                                      <>Editar usuário <FaEdit /></>
                                    )}
                                  </Button>
                                )}
                                {hasResourceRole(
                                  "I_CONTAS_VINCULAR_USUARIO"
                                ) && (
                                  <Button
                                    className={`mt-2 h-10 w-[165px] gap-4 px-4 py-0 text-sm ${person.attributes ? "bg-red-700" : "bg-slate-500"}`}
                                    onClick={() =>
                                      handleUserLink(
                                        person.id,
                                        person.attributes
                                          ? "desvinculate"
                                          : "vinculate"
                                      )
                                    }
                                  >
                                    {person.attributes
                                      ? "Desvincular usuário"
                                      : "Vincular usuário"}
                                  </Button>
                                )}
                                <ConfirmDialog
                                  open={dialogOpen}
                                  onOpenChange={setDialogOpen}
                                  title="Confirmar ação"
                                  description={`Você tem certeza que deseja ${selectedUser?.action === "vinculate" ? "vincular" : "desvincular"} este usuário?`}
                                  onConfirm={confirmUserLink}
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

          <UserListPagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
          <div className="text-xs italic text-Neutral-500">
            * As opções de serviço são exibidas de acordo com as permissões do
            usuário
          </div>
        </div>
      </div>
    )
  );
}
