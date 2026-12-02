import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { BASE_PATH } from "../../../constants/base-path";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../../components/ui/ui/alert-dialog";
import { useKc } from "../../../service/auth/useKc";
import { httpClient } from "../../../service/api";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { toast } from "../../../components/ui/toast/use-toast";
import InstitutionField from "../../../components/institution/InstitutionField";

interface Role {
  id: string;
  name: string;
}

interface Group {
  id: string;
  name: string;
}

const templateRoles = {
  TODOS: [
    "I_CAMADAS",
    "I_CAMADAS_EXCLUIR_CAMADA",
    "I_CONTAS_ADICIONAR_AREA_DE_RESTRICAO",
    "I_CONTAS_EDITAR_AREA_DE_RESTRICAO",
    "I_CONTAS_EXCLUIR_AREA_DE_RESTRICAO",
    "I_CONTAS_GERENCIAR_AREAS_DE_RESTRICAO",
    "I_CONTAS_VINCULAR_USUARIO",
    "I_CONTEXTOS_EDITAR_PROPRIEDADES_DO_MAPA",
    "I_FORMULARIOS",
    "I_FORMULARIOS_DICIONARIO",
    "I_FORMULARIOS_VISUALIZAR_ENVIOS",
    "I_PUBLICACOES_DE_CAMADAS_PUBLICACAO_VIEW",
    "I_CAMADAS_ASSOCIACOES",
    "I_CAMADAS_GEOMETRIAS",
    "I_CONTAS_ADICIONAR_GRUPO",
    "I_CONTAS_EDITAR_GRUPO",
    "I_CONTAS_EXCLUIR_GRUPO",
    "I_CONTAS_GERENCIAR_GRUPOS",
    "I_CONTEXTOS",
    "I_CONTEXTOS_EXCLUIR_CONTEXTO",
    "I_FORMULARIOS_CRIAR_ASSOCIACAO",
    "I_FORMULARIOS_EDITAR_FORMULARIO",
    "I_PUBLICACOES_DE_CAMADAS",
    "I_RESPOSTAS_CRIAR_NOVA_RESPOSTA",
    "I_CAMADAS_CRIAR_CAMADA",
    "I_CONTAS",
    "I_CONTAS_ADICIONAR_USUARIO",
    "I_CONTAS_EDITAR_USUARIO",
    "I_CONTAS_EXCLUIR_USUARIO",
    "I_CONTAS_GERENCIAR_USUARIOS",
    "I_CONTEXTOS_CRIAR_CONTEXTO",
    "I_CONTEXTOS_FAVORITAR_CONTEXTO",
    "I_FORMULARIOS_CRIAR_FORMULARIO",
    "I_FORMULARIOS_EXCLUIR_FORMULARIO",
    "I_PUBLICACOES_DE_CAMADAS_CONFIGURACAO_GEOSERVER",
    "I_RESPOSTAS_EDITAR_RESPOSTA",
    "I_CAMADAS_GRUPO",
    "I_CARGA_DE_DADOS",
    "I_RELATORIOS",
    "I_RELATORIOS_CRIAR_RELATORIO",
    "I_RELATORIOS_EDITAR_RELATORIO",
    "I_RELATORIOS_EXCLUIR_RELATORIO",
    "I_RELATORIOS_VISUALIZAR_RELATORIO",
  ],
  GESTOR: [
    "I_CAMADAS",
    "I_CAMADAS_EXCLUIR_CAMADA",
    "I_CONTAS_ADICIONAR_AREA_DE_RESTRICAO",
    "I_CONTAS_EDITAR_AREA_DE_RESTRICAO",
    "I_CONTAS_EXCLUIR_AREA_DE_RESTRICAO",
    "I_CONTAS_GERENCIAR_AREAS_DE_RESTRICAO",
    "I_CONTAS_VINCULAR_USUARIO",
    "I_CONTEXTOS_EDITAR_PROPRIEDADES_DO_MAPA",
    "I_FORMULARIOS",
    "I_FORMULARIOS_DICIONARIO",
    "I_FORMULARIOS_VISUALIZAR_ENVIOS",
    "I_PUBLICACOES_DE_CAMADAS_PUBLICACAO_VIEW",
    "I_CAMADAS_ASSOCIACOES",
    "I_CAMADAS_GEOMETRIAS",
    "I_CONTAS_ADICIONAR_GRUPO",
    "I_CONTAS_EDITAR_GRUPO",
    "I_CONTAS_EXCLUIR_GRUPO",
    "I_CONTAS_GERENCIAR_GRUPOS",
    "I_CONTEXTOS",
    "I_CONTEXTOS_EXCLUIR_CONTEXTO",
    "I_FORMULARIOS_CRIAR_ASSOCIACAO",
    "I_FORMULARIOS_EDITAR_FORMULARIO",
    "I_PUBLICACOES_DE_CAMADAS",
    "I_RESPOSTAS_CRIAR_NOVA_RESPOSTA",
    "I_CAMADAS_CRIAR_CAMADA",
    "I_CAMADAS_GRUPO",
    "I_CONTAS",
    "I_CONTAS_ADICIONAR_USUARIO",
    "I_CONTAS_EDITAR_USUARIO",
    "I_CONTAS_EXCLUIR_USUARIO",
    "I_CONTAS_GERENCIAR_USUARIOS",
    "I_CONTEXTOS_CRIAR_CONTEXTO",
    "I_CONTEXTOS_FAVORITAR_CONTEXTO",
    "I_FORMULARIOS_CRIAR_FORMULARIO",
    "I_FORMULARIOS_EXCLUIR_FORMULARIO",
    "I_RESPOSTAS_EDITAR_RESPOSTA",
    "I_RELATORIOS",
    "I_RELATORIOS_CRIAR_RELATORIO",
    "I_RELATORIOS_EDITAR_RELATORIO",
    "I_RELATORIOS_EXCLUIR_RELATORIO",
    "I_RELATORIOS_VISUALIZAR_RELATORIO",
    "GESTOR",
  ],
  PUBLICADOR: ["I_CONTEXTOS", "I_CARGA_DE_DADOS", "PUBLICADOR"],
  EDITOR: [
    "I_CAMADAS",
    "I_CAMADAS_GRUPO",
    "I_CONTEXTOS",
    "EDITOR",
    "I_CAMADAS_GEOMETRIAS",
    "I_RESPOSTAS_EDITAR_RESPOSTA",
    "I_RESPOSTAS_CRIAR_NOVA_RESPOSTA",
    "I_FORMULARIOS",
    "I_FORMULARIOS_VISUALIZAR_ENVIOS",
  ],
  BLOQUEADO: ["BLOQUEADO"],
  VISUALIZADOR: ["I_CONTEXTOS", "VISUALIZADOR"],
};

const UserRoles = () => {
  const { hasResourceRole, getUserSub, getToken, kc, isAuthenticaded } =
    useKc();
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<Group[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState("");
  const [institutionId, setInstitutionId] = useState<string | null>(null);

  const isAdmin = hasResourceRole("ADMIN") || hasResourceRole("GESTOR");
  // /institutions exige ADMIN mesmo para leitura — GESTOR toma 403 até na
  // listagem, então o `isAdmin` acima não serve para o campo Instituição.
  const isAdminOnly = hasResourceRole("ADMIN");
  const isOwnUser = getUserSub() === userId;
  const canEditEmail = isAdmin || isOwnUser;

  // Usuários sem ADMIN/GESTOR recebem 403 nos endpoints /management/account,
  // então os dados da própria conta vêm da Account API do Keycloak.
  // fetch direto: o interceptor do httpClient remove o Authorization de URLs
  // fora do VITE_IDESP_URL.
  const kcAccountUrl = `${kc.authServerUrl?.replace(/\/$/, "")}/realms/${kc.realm}/account/`;

  const fetchOwnAccount = async () => {
    const response = await fetch(kcAccountUrl, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
    });
    if (!response.ok)
      throw new Error(`Erro ao carregar conta: ${response.status}`);
    return response.json();
  };

  const fetchOwnUser = async () => {
    const account = await fetchOwnAccount();
    return {
      roles: [] as Role[],
      groups: [] as Group[],
      user: {
        id: userId!,
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
        // A Account API do Keycloak não expõe instituição; o campo só é
        // editável por ADMIN, que sempre cai no fetchUser.
        institution: undefined as { id: string } | undefined,
        institutionId: undefined as string | undefined,
        userName: account.username,
      },
    };
  };

  const {
    data: currentUser,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => (!isAdmin && isOwnUser ? fetchOwnUser() : fetchUser(userId!)),
    // Aguarda o init assíncrono do Keycloak: sem isso, em acesso direto à
    // página a busca dispara sem token e retorna dados incompletos do usuário.
    enabled: !!userId && isAuthenticaded,
    staleTime: 5 * 60 * 1000, // Optional: cache for 5 minutes
    retry: false,
  });
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const getRoles = useQuery({
    queryKey: ["roles"],
    queryFn: async () => {
      const response = await httpClient.get(
        `${import.meta.env.VITE_API_URL}/management/account/role`
      );
      return response.data.items;
    },
    enabled: isAdmin,
  });

  const getGroups = useQuery({
    queryKey: ["groupsUser"],
    queryFn: async () => {
      const response = await httpClient.get(
        `${import.meta.env.VITE_API_URL}/management/account/group/IDESP?page=0&max=100`
      );

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const formattedGroups = response.data.items.map((group: any) => ({
        id: group.id,
        name: group.name,
      }));
      setGroups(formattedGroups);
      return response.data;
    },
    enabled: isAdmin,
  });

  const fetchUser = async (userId: string) => {
    const response = await httpClient.get(
      `${import.meta.env.VITE_API_URL}/management/account/user/${userId}`
    );

    return {
      roles: response.data.roles,
      groups: response.data.groups.map((group: any) => ({
        id: group.id,
        name: group.name,
      })),
      user: {
        id: response.data.id,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        email: response.data.email,
        institution: response.data.institution as { id: string } | undefined,
        institutionId: response.data.institutionId as string | undefined,
        userName: response.data.userName,
      },
    };
  };

  useEffect(() => {
    if (currentUser) {
      setSelectedRoles(currentUser.roles);
      setSelectedGroups(currentUser.groups);
      setEmailInput(currentUser.user.email ?? "");
      setInstitutionId(
        currentUser.user.institution?.id ??
          currentUser.user.institutionId ??
          null,
      );
    }
  }, [currentUser]);

  const handleCheckboxChange = (role: Role) => {
    setSelectedRoles((prevSelectedRoles) =>
      prevSelectedRoles.some((r) => r.id === role.id)
        ? prevSelectedRoles.filter((r) => r.id !== role.id)
        : [...prevSelectedRoles, role]
    );
  };

  const handleGroupCheckboxChange = (group: Group) => {
    setSelectedGroups((prevSelectedGroups) =>
      prevSelectedGroups.some((g) => g.id === group.id)
        ? prevSelectedGroups.filter((g) => g.id !== group.id)
        : [...prevSelectedGroups, group]
    );
  };

  const handleTemplateChange = (template: keyof typeof templateRoles) => {
    const confirmed = window.confirm(
      `Você tem certeza que deseja aplicar o template ${template}?`
    );
    if (!confirmed) return;

    setSelectedTemplate(template);
    const templateRoleNames = templateRoles[template];
    const newSelectedRoles = getRoles.data.filter((role: Role) =>
      templateRoleNames.includes(role.name)
    );
    setSelectedRoles(newSelectedRoles);
  };

  const formatRoleName = (roleName: string) => {
    const prefixes = [
      "PUBLICACOES_DE_CAMADAS_",
      "CONTAS_",
      "CONTEXTOS_",
      "FORMULARIOS_",
      "RESPOSTAS_",
      "CAMADAS_",
    ];

    let formattedName = roleName.replace(/^I_/, "");
    let prefixSpan = "";

    prefixes.forEach((prefix) => {
      if (formattedName.startsWith(prefix)) {
        prefixSpan = prefix.slice(0, -1); // Remove the last character "_"
        formattedName = formattedName.replace(prefix, "");
      }
    });

    if (prefixSpan) {
      return `<span class="bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded dark:bg-blue-900 dark:text-blue-300">${prefixSpan}</span> ${formattedName}`;
    } else {
      return `<span class="bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded dark:bg-blue-900 dark:text-blue-300 ${formattedName === "GESTOR" || formattedName === "ADMIN" || formattedName === "ADMINISTRADOR" || formattedName === "EDITOR" || formattedName === "PUBLICADOR" || formattedName === "VISUALIZADOR" ? "bg-red-100 text-red-800" : ""}">${formattedName}</span>`;
    }
  };

  const roleOrder = [
    "ADMINISTRADOR",
    "ADMIN",
    "GESTOR",
    "EDITOR",
    "PUBLICADOR",
    "VISUALIZADOR",
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sortRoles = (a: any, b: any) => {
    const indexA = roleOrder.indexOf(a.name);
    const indexB = roleOrder.indexOf(b.name);

    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;
    return a.name.localeCompare(b.name);
  };

  const alertDialog = ({ onConfirm }: { onConfirm: () => void }) => {
    return (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button className="px-2 py-1">Salvar alterações</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Você tem certeza que deseja salvar as alterações?
            </AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            Você está prestes a modificar os perfis e grupos do usuário.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel className="px-2 py-1">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction className="px-2 py-1" onClick={onConfirm}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  };

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const saveChanges = async () => {
    if (!currentUser) return;

    const newEmail = emailInput.trim();
    if (!isValidEmail(newEmail)) {
      setEmailError("Digite um endereço de e-mail válido.");
      return;
    }

    if (!isAdmin && isOwnUser) {
      try {
        const account = await fetchOwnAccount();
        const response = await fetch(kcAccountUrl, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ ...account, email: newEmail }),
        });
        if (!response.ok)
          throw new Error(`Erro ao atualizar e-mail: ${response.status}`);
        toast({
          title: "Alterações salvas com sucesso!",
          variant: "default",
        });
      } catch (error) {
        console.error("Erro ao salvar alterações:", error);
        toast({
          title: "Erro ao salvar alterações",
          description: "Aconteceu algum erro, tente novamente mais tarde.",
          variant: "destructive",
        });
      }
      return;
    }

    if (selectedGroups.length === 0) {
      toast({
        title: "Erro ao salvar alterações",
        description: "É necessário selecionar pelo menos um grupo",
        variant: "destructive",
      });
      return;
    }
    // Campos do usuário achatados no corpo (como na versão SIMM): o backend
    // regrava o registro a partir deles, então firstName/lastName precisam ir
    // junto para não serem apagados ao salvar.
    const updatedUser = {
      ...currentUser.user,
      email: newEmail,
      institution: institutionId ? { id: institutionId } : undefined,
      roles: selectedRoles,
      groups: selectedGroups,
      system: "IDESP",
    };
    try {
      await httpClient.put(
        `${import.meta.env.VITE_API_URL}/management/account/user/${currentUser.user.id}`,
        updatedUser
      );
      toast({
        title: "Alterações salvas com sucesso!",
        variant: "default",
      });
      navigate(`${BASE_PATH}/management`);
    } catch (error) {
      console.error("Erro ao salvar alterações:", error);
      alert("Erro ao salvar alterações.");
    }
  };

  console.log(currentUser);

  return (
    (hasResourceRole("I_CONTAS_EDITAR_USUARIO") || canEditEmail) && (
      <div className="container pb-10 ">
        {getRoles.isLoading ? (
          <div>Loading roles...</div>
        ) : (
          <div>
            <h2 className="mt-10 bg-[#EFF2F5] px-2 py-2 text-lg font-semibold text-gray-800">
              Usuário
            </h2>
            <div className="mt-4 flex w-full items-start justify-between gap-x-5">
              <div className="grid grid-flow-row gap-y-1 text-sm text-gray-700">
                {currentUser && (
                  <>
                    <div>
                      <strong>Identificador:</strong>{" "}
                      {currentUser.user.userName} ({currentUser.user.id})
                    </div>
                    <div>
                      <strong>Nome:</strong> {currentUser.user.firstName}{" "}
                      {currentUser.user.lastName}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <strong>Email:</strong>
                      {canEditEmail ? (
                        <Input
                          name="email"
                          type="email"
                          placeholder="Digite o novo e-mail"
                          className="h-8 w-72"
                          value={emailInput}
                          onChange={(e) => {
                            setEmailInput(e.target.value);
                            setEmailError("");
                          }}
                        />
                      ) : (
                        <span>{currentUser.user.email}</span>
                      )}
                    </div>
                    {emailError && (
                      <span className="text-xs text-red-600">
                        {emailError}
                      </span>
                    )}
                    {/* Instituição: só ADMIN lista/edita — a API responde 403
                        para os demais perfis, inclusive na leitura. */}
                    {isAdminOnly && (
                      <InstitutionField
                        value={institutionId}
                        onChange={setInstitutionId}
                      />
                    )}
                  </>
                )}
                {isLoading && <div>Loading user data...</div>}
              </div>
              {(isAdmin || isOwnUser) && alertDialog({ onConfirm: saveChanges })}
            </div>

            {isAdmin && (
            <>
            <h2 className="mt-10 bg-[#EFF2F5] px-2 py-2 text-lg font-semibold text-gray-800">
              Grupos
            </h2>
            <div className="mt-4 grid w-full grid-flow-row gap-x-5 gap-y-1 text-sm text-gray-700 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2">
              <div>
                <span className="mb-2 mt-5 block text-sm font-semibold text-gray-800">
                  Lista de Grupos
                </span>

                <div className="h-80 w-full overflow-x-auto border-2 px-4 py-4">
                  {getGroups.isLoading ? (
                    <div>Loading groups...</div>
                  ) : (
                    groups.map((group) => (
                      <div
                        key={group.id}
                        className={`flex gap-x-1 ${selectedGroups?.some((g) => g.id === group.id) ? "hidden" : ""}`}
                      >
                        <input
                          type="checkbox"
                          id={group.id}
                          name={group.name}
                          checked={selectedGroups?.some(
                            (g) => g.id === group.id
                          )}
                          onChange={() =>
                            handleGroupCheckboxChange({
                              id: group.id,
                              name: group.name,
                            })
                          }
                        />
                        <label htmlFor={group.id}>{group.name}</label>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div>
                <span className="mb-2 mt-5 block text-sm font-semibold text-gray-800">
                  Grupos Selecionados
                </span>
                <div className="h-80 w-full overflow-x-auto border-2 px-4 py-4">
                  {selectedGroups.length > 0 &&
                    selectedGroups.map((group) => (
                      <div key={group.id} className="flex gap-x-1">
                        <input
                          type="checkbox"
                          id={group.id}
                          name={group.name}
                          checked={selectedGroups?.some(
                            (g) => g.id === group.id
                          )}
                          onChange={() =>
                            handleGroupCheckboxChange({
                              id: group.id,
                              name: group.name,
                            })
                          }
                        />
                        <label htmlFor={group.id}>{group.name}</label>
                      </div>
                    ))}
                </div>
              </div>
            </div>
            <h2 className="mt-10 bg-[#EFF2F5] px-2 py-2 text-lg font-semibold text-gray-800">
              Modelos de Perfil
            </h2>
            <div className="mt-4 grid w-full grid-flow-row gap-x-5 gap-y-1 text-sm text-gray-700 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
              {Object.keys(templateRoles).map((template) => (
                <div key={template} className="flex gap-x-1">
                  <input
                    type="radio"
                    id={template}
                    name="template"
                    value={template}
                    checked={selectedTemplate === template}
                    onChange={() =>
                      handleTemplateChange(
                        template as keyof typeof templateRoles
                      )
                    }
                  />
                  <label htmlFor={template}>{template}</label>
                </div>
              ))}
            </div>
            <h2 className="mt-10 bg-[#EFF2F5] px-2 py-2 text-lg font-semibold text-gray-800">
              Perfis
            </h2>
            <div className="mt-4 grid w-full grid-flow-row gap-x-5 gap-y-1 text-sm text-gray-700 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
              {getRoles.data
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .filter(
                  (role: any) =>
                    role.name.includes("I_") ||
                    role.name === "GESTOR" ||
                    role.name === "ADMIN" ||
                    role.name === "ADMINISTRADOR" ||
                    role.name === "EDITOR" ||
                    role.name === "PUBLICADOR" ||
                    role.name === "VISUALIZADOR"
                )
                .sort(sortRoles)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .map((role: any) => (
                  <div key={role.id} className="flex  gap-x-1">
                    <input
                      type="checkbox"
                      id={role.id}
                      name={role.name}
                      checked={selectedRoles?.some((r) => r.id === role.id)}
                      onChange={() =>
                        handleCheckboxChange({ id: role.id, name: role.name })
                      }
                    />
                    <label
                      className={`truncate`}
                      htmlFor={role.id}
                      dangerouslySetInnerHTML={{
                        __html: formatRoleName(role.name),
                      }}
                    />
                  </div>
                ))}
            </div>
            </>
            )}
          </div>
        )}

        {isAdmin && (
          <div className="flex justify-end">
            {alertDialog({ onConfirm: saveChanges })}
          </div>
        )}
      </div>
    )
  );
};

export default UserRoles;
