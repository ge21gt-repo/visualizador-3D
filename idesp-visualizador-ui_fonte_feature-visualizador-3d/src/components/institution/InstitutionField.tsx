import { useMemo, useState } from "react";
import { FaPlus, FaTimes } from "react-icons/fa";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { GetAllInstitutions } from "../../hooks/useInstitution";
import InstitutionDialog, { FIELD_FOCUS } from "./InstitutionDialog";

interface InstitutionFieldProps {
  value: string | null;
  onChange: (institutionId: string | null) => void;
  /** Quando falso, o campo é somente leitura (sem dropdown nem botão "+"). */
  canEdit?: boolean;
}

export default function InstitutionField({
  value,
  onChange,
  canEdit = true,
}: InstitutionFieldProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const institutions = GetAllInstitutions(canEdit);

  const sortedInstitutions = useMemo(
    () =>
      [...(institutions.data ?? [])].sort((a, b) =>
        (a?.name ?? "").localeCompare(b?.name ?? "", "pt-BR", {
          sensitivity: "base",
        }),
      ),
    [institutions.data],
  );

  const selected = sortedInstitutions.find((item) => item.id === value);

  if (!canEdit) {
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <strong>Instituição:</strong>
        <span>{selected?.name ?? "—"}</span>
      </div>
    );
  }

  // A listagem exige perfil ADMIN; sem ele a API responde 403.
  const loadFailed = institutions.isError;

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <strong>
        <label htmlFor="user-institution">Instituição:</label>
      </strong>
      <Select
        value={value ?? undefined}
        onValueChange={onChange}
        disabled={institutions.isLoading || loadFailed}
      >
        <SelectTrigger
          id="user-institution"
          className={`h-8 w-72 px-3 ${FIELD_FOCUS}`}
          aria-invalid={loadFailed}
        >
          <SelectValue
            placeholder={
              loadFailed
                ? "Sem permissão para listar instituições"
                : institutions.isLoading
                  ? "Carregando instituições..."
                  : "Selecione a instituição"
            }
          />
        </SelectTrigger>
        <SelectContent>
          {sortedInstitutions.map((institution) => (
            <SelectItem key={institution.id} value={institution.id}>
              {institution.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Ações do campo agrupadas: cadastrar (primária) e limpar (discreta). */}
      <Button
        type="button"
        title="Cadastrar nova instituição"
        aria-label="Cadastrar nova instituição"
        className="h-8 w-8 shrink-0 p-0"
        onClick={() => setIsDialogOpen(true)}
      >
        <FaPlus aria-hidden />
      </Button>
      {value && (
        <Button
          type="button"
          variant="ghost"
          title="Remover instituição selecionada"
          aria-label="Remover instituição selecionada"
          className="h-8 w-8 shrink-0 p-0 text-Neutral-500 hover:text-Neutral-700"
          onClick={() => onChange(null)}
        >
          <FaTimes aria-hidden />
        </Button>
      )}

      {loadFailed && (
        <span className="basis-full text-xs text-destructive">
          Não foi possível carregar as instituições — a gestão de instituições
          exige o perfil ADMIN.
        </span>
      )}

      <InstitutionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onCreated={(institution) => onChange(institution.id)}
        onDeleted={(institutionId) => {
          if (institutionId === value) onChange(null);
        }}
      />
    </div>
  );
}
