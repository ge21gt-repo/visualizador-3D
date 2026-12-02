import React, { useEffect, useMemo, useState } from "react";
import { FaEdit, FaPlus, FaSearch, FaTrash } from "react-icons/fa";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { toast } from "../ui/toast/use-toast";
import {
  EMPTY_INSTITUTION_FORM,
  GetAllInstitutions,
  Institution,
  InstitutionPayload,
  useInstitutionMutations,
} from "../../hooks/useInstitution";

interface InstitutionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chamado após criar uma instituição, para já selecioná-la no formulário. */
  onCreated?: (institution: Institution) => void;
  /** Chamado ao excluir, para limpar a seleção caso ela aponte para o item. */
  onDeleted?: (institutionId: string) => void;
}

const FORM_ID = "institution-form";

/**
 * Foco dos campos. O padrão do shadcn (`ring-2` + `ring-offset-2` na cor
 * `--ring`, quase preta) desenha um retângulo escuro 4px FORA do campo. Mesmo
 * um `ring-1` sem offset ainda cresce 1px para fora, deixando o campo focado
 * maior que os vizinhos — é a borda que "escapa" do alinhamento do formulário.
 * Com `ring-inset` o anel é pintado por dentro: o campo mantém exatamente a
 * mesma caixa, focado ou não, e o destaque usa a cor Primary-600 do SIMM.
 */
export const FIELD_FOCUS =
  "focus:ring-1 focus:ring-inset focus:ring-Primary-600 focus:ring-offset-0 focus:border-Primary-600 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-Primary-600 focus-visible:ring-offset-0 focus-visible:border-Primary-600";

const NUMERIC_FIELDS: { key: keyof InstitutionPayload; label: string }[] = [
  { key: "contexts", label: "Contextos" },
  { key: "groups", label: "Grupos" },
  { key: "forms", label: "Formulários" },
  { key: "themes", label: "Temas" },
];

function describeError(error: unknown) {
  const status = (error as { response?: { status?: number } })?.response
    ?.status;
  if (status === 403)
    return "Sem permissão: a gestão de instituições exige o perfil ADMIN.";
  return "Aconteceu algum erro, tente novamente mais tarde.";
}

/** Marcador vermelho do cabeçalho, no mesmo padrão dos títulos das telas de gestão. */
function AccentBar() {
  return <span aria-hidden className="h-5 w-1.5 shrink-0 bg-Accent-300" />;
}

export default function InstitutionDialog({
  open,
  onOpenChange,
  onCreated,
  onDeleted,
}: InstitutionDialogProps) {
  const [view, setView] = useState<"form" | "list">("form");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<InstitutionPayload>(EMPTY_INSTITUTION_FORM);
  const [errors, setErrors] = useState<{ name?: string; type?: string }>({});
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const institutions = GetAllInstitutions(open);
  const { createInstitution, updateInstitution, deleteInstitution } =
    useInstitutionMutations();

  const isSaving = createInstitution.isPending || updateInstitution.isPending;
  const total = institutions.data?.length ?? 0;

  // Toda abertura do dialog começa em um formulário limpo de criação.
  useEffect(() => {
    if (open) {
      setView("form");
      setEditingId(null);
      setForm(EMPTY_INSTITUTION_FORM);
      setErrors({});
      setSearch("");
      setConfirmDeleteId(null);
    }
  }, [open]);

  const filteredInstitutions = useMemo(() => {
    const items = institutions.data ?? [];
    const sorted = [...items].sort((a, b) =>
      (a?.name ?? "").localeCompare(b?.name ?? "", "pt-BR", {
        sensitivity: "base",
      }),
    );
    const term = search.trim().toLowerCase();
    if (!term) return sorted;
    return sorted.filter(
      (item) =>
        (item?.name ?? "").toLowerCase().includes(term) ||
        (item?.type ?? "").toLowerCase().includes(term),
    );
  }, [institutions.data, search]);

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_INSTITUTION_FORM);
    setErrors({});
    setView("form");
  };

  const startEdit = (institution: Institution) => {
    setEditingId(institution.id);
    setForm({
      name: institution.name ?? "",
      description: institution.description ?? "",
      type: institution.type ?? "",
      contexts: institution.contexts ?? 0,
      groups: institution.groups ?? 0,
      forms: institution.forms ?? 0,
      themes: institution.themes ?? 0,
    });
    setErrors({});
    setView("form");
  };

  const handleSubmit = async () => {
    const name = form.name.trim();
    const nextErrors: { name?: string; type?: string } = {};
    if (!name) nextErrors.name = "Informe o nome da instituição.";
    const type = form.type.trim();
    if (!type) nextErrors.type = "Informe o tipo da instituição.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload: InstitutionPayload = {
      ...form,
      name,
      type,
      description: form.description?.trim() ?? "",
    };

    try {
      if (editingId) {
        await updateInstitution.mutateAsync({ ...payload, id: editingId });
        toast({ title: "Instituição atualizada com sucesso!" });
        // Volta à lista com o formulário limpo, para a aba "Cadastrar" não
        // reabrir com os dados do registro recém-editado.
        startCreate();
        setView("list");
      } else {
        const created = await createInstitution.mutateAsync(payload);
        toast({ title: "Instituição cadastrada com sucesso!" });
        if (created?.id) onCreated?.(created);
        onOpenChange(false);
      }
    } catch (error) {
      console.error(error);
      toast({
        title: editingId
          ? "Erro ao atualizar instituição"
          : "Erro ao cadastrar instituição",
        description: describeError(error),
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (institutionId: string) => {
    try {
      await deleteInstitution.mutateAsync(institutionId);
      onDeleted?.(institutionId);
      if (editingId === institutionId) startCreate();
      toast({ title: "Instituição excluída com sucesso!" });
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro ao excluir instituição",
        description: describeError(error),
        variant: "destructive",
      });
    } finally {
      setConfirmDeleteId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Paridade visual com o modal do idesp-simm-front, que roda sob outro
          tema: lá a fonte do body é Inter e `--input` (borda dos campos) é
          mais escura que a deste repo. Ambas são aplicadas só neste escopo,
          para não repaginar o restante do visualizador. O `zIndex` precisa
          ser repetido porque o DialogContent espalha `props` depois do seu
          `style` interno, então um `style` nosso o substituiria por inteiro. */}
      <DialogContent
        className="max-w-2xl gap-5 font-[Inter]"
        style={
          {
            zIndex: 9995,
            "--input": "214.3 25% 78%",
          } as React.CSSProperties
        }
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-Neutral-700">
            <AccentBar />
            {view === "list"
              ? "Instituições cadastradas"
              : editingId
                ? "Editar instituição"
                : "Nova instituição"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-Neutral-500">
            {view === "list"
              ? "Edite ou exclua uma instituição já cadastrada no SIMM."
              : "Nome e tipo são obrigatórios. Os demais campos podem ser preenchidos depois."}
          </DialogDescription>
        </DialogHeader>

        {/* O Tabs local sobrescreve `value` com estado interno semeado por
            `defaultValue`, então ele ignora um valor controlado. O `key`
            remonta o componente a cada troca de aba, mantendo o destaque em
            sincronia inclusive nas mudanças programáticas de `view`. */}
        <Tabs
          key={view}
          defaultValue={view}
          onValueChange={(next) => setView(next as "form" | "list")}
        >
          <TabsList className="w-full justify-start">
            <TabsTrigger value="form">
              {editingId ? "Editar" : "Cadastrar"}
            </TabsTrigger>
            <TabsTrigger value="list">
              Cadastradas
              {total > 0 && (
                <span className="ml-1.5 text-xs font-normal text-Neutral-500">
                  ({total})
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {view === "form" ? (
          <form
            id={FORM_ID}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit();
            }}
            className="max-h-[55vh] space-y-5 overflow-y-auto pr-1"
          >
            {/* Bloco principal: o que identifica a instituição. */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="institution-name" className="mt-0">
                  Nome <span className="text-Accent-300">*</span>
                </Label>
                <Input
                  id="institution-name"
                  autoFocus
                  autoComplete="off"
                  placeholder="Ex.: Secretaria de Meio Ambiente"
                  value={form.name}
                  aria-required
                  aria-invalid={!!errors.name}
                  aria-describedby={
                    errors.name ? "institution-name-error" : undefined
                  }
                  className={`${FIELD_FOCUS} ${errors.name ? "border-destructive" : ""}`}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
                {errors.name && (
                  <p
                    id="institution-name-error"
                    className="text-xs text-destructive"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="institution-type" className="mt-0">
                    Tipo <span className="text-Accent-300">*</span>
                  </Label>
                  <Input
                    id="institution-type"
                    autoComplete="off"
                    placeholder="Ex.: Cidade"
                    value={form.type}
                    aria-required
                    aria-invalid={!!errors.type}
                    aria-describedby={
                      errors.type ? "institution-type-error" : undefined
                    }
                    className={`${FIELD_FOCUS} ${errors.type ? "border-destructive" : ""}`}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, type: e.target.value }));
                      setErrors((prev) => ({ ...prev, type: undefined }));
                    }}
                  />
                  {errors.type && (
                    <p
                      id="institution-type-error"
                      className="text-xs text-destructive"
                    >
                      {errors.type}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="institution-description" className="mt-0">
                  Descrição
                </Label>
                <Textarea
                  id="institution-description"
                  rows={3}
                  className={FIELD_FOCUS}
                  placeholder="Ex.: Órgão estadual responsável pelo licenciamento"
                  value={form.description ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            {/* Bloco secundário: metadados quantitativos, subordinados ao bloco
                acima. O título fica FORA do card, alinhado à esquerda com os
                demais campos — um <legend> seria renderizado sobre a linha da
                borda, cortando-a. Daí o role="group" + aria-labelledby. */}
            <section role="group" aria-labelledby="institution-metrics-label">
              <h3
                id="institution-metrics-label"
                className="text-xs font-semibold uppercase tracking-wide text-Neutral-500"
              >
                Quantitativos
              </h3>
              <p className="mt-1 text-xs text-Neutral-500">
                Opcional. Números iniciais de contextos, grupos, formulários e
                temas da instituição.
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3 rounded-md border border-border bg-Neutral-50 p-4 sm:grid-cols-4">
                {NUMERIC_FIELDS.map(({ key, label }) => (
                  <div key={key} className="space-y-1.5">
                    <Label
                      htmlFor={`institution-${key}`}
                      className="mt-0 text-xs"
                    >
                      {label}
                    </Label>
                    <Input
                      id={`institution-${key}`}
                      type="number"
                      min={0}
                      inputMode="numeric"
                      className={`h-9 bg-background ${FIELD_FOCUS}`}
                      value={String(form[key] ?? 0)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          [key]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </section>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="relative">
              <FaSearch
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-Neutral-500"
              />
              <Input
                type="search"
                aria-label="Pesquisar instituição"
                placeholder="Pesquisar por nome ou tipo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`pl-9 ${FIELD_FOCUS}`}
              />
            </div>
            <div className="max-h-[45vh] min-h-[12rem] overflow-y-auto pr-1">
              {institutions.isLoading ? (
                <p className="py-10 text-center text-sm text-Neutral-500">
                  Carregando instituições...
                </p>
              ) : institutions.isError ? (
                <p className="py-10 text-center text-sm text-destructive">
                  {describeError(institutions.error)}
                </p>
              ) : filteredInstitutions.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <p className="text-sm text-Neutral-500">
                    {search
                      ? "Nenhuma instituição corresponde à pesquisa."
                      : "Nenhuma instituição cadastrada ainda."}
                  </p>
                  {!search && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="gap-2"
                      onClick={startCreate}
                    >
                      <FaPlus aria-hidden /> Cadastrar a primeira
                    </Button>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {filteredInstitutions.map((institution) => (
                    <li
                      key={institution.id}
                      className="flex items-center justify-between gap-4 rounded-md px-2 py-3 transition-colors hover:bg-Neutral-50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-Neutral-700">
                            {institution.name}
                          </span>
                          {institution.type && (
                            <Badge
                              variant="secondary"
                              className="shrink-0 font-medium"
                            >
                              {institution.type}
                            </Badge>
                          )}
                        </div>
                        {institution.description && (
                          <p className="mt-0.5 truncate text-xs text-Neutral-500">
                            {institution.description}
                          </p>
                        )}
                      </div>

                      {confirmDeleteId === institution.id ? (
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs text-Neutral-600">
                            Excluir esta instituição?
                          </span>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={deleteInstitution.isPending}
                            onClick={() => handleDelete(institution.id)}
                          >
                            {deleteInstitution.isPending
                              ? "Excluindo..."
                              : "Excluir"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="gap-2 text-Neutral-600"
                            aria-label={`Editar ${institution.name}`}
                            onClick={() => startEdit(institution)}
                          >
                            <FaEdit aria-hidden /> Editar
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="gap-2 text-Neutral-600 hover:bg-destructive/10 hover:text-destructive"
                            aria-label={`Excluir ${institution.name}`}
                            onClick={() => setConfirmDeleteId(institution.id)}
                          >
                            <FaTrash aria-hidden /> Excluir
                          </Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {view === "form" ? "Cancelar" : "Fechar"}
          </Button>
          {view === "form" && (
            <Button type="submit" form={FORM_ID} disabled={isSaving}>
              {isSaving
                ? "Salvando..."
                : editingId
                  ? "Salvar alterações"
                  : "Cadastrar instituição"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
