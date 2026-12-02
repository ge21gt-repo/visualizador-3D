import { IoMdClose } from "react-icons/io";
import { SlLayers } from "react-icons/sl";
import { usePainel } from "../../../hook";
import { STYLING_KEY, StylingBoard } from ".";
import { Button } from "../../../../ui/button";
import { CHANGE_STYLE, CREATE_STYLE, EDIT_STYLE } from "./constants/steps";
import { useFormContext } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { StylingService } from "./service/service";
import { useLayer } from "../../folder/hook";
import { cn } from "../../../../../utils/cn";
import { useToast } from "../../../../ui/toast/use-toast";
import { useKc } from "../../../../../service/auth/useKc";

const STYLE_CRUD_ROLES = ["ADMIN", "GESTOR", "EDITOR", "PUBLICADOR"];

type HeaderProps = {
  step: string;
  changeStep: (step: string) => void;
};

export function Header({ step, changeStep }: HeaderProps) {
  const { watch, setValue, getValues } = useFormContext();
  const { hasResourceRole } = useKc();
  const canManageStyles = STYLE_CRUD_ROLES.some((role) =>
    hasResourceRole(role)
  );
  const queryClient = useQueryClient();
  const { toggleSub } = usePainel();
  const stylingId = watch(STYLING_KEY);
  const styleValue = watch(`${stylingId}.options.styles`);
  const service = watch(`${stylingId}.service`);

  const { toast } = useToast();

  const { data: layer } = useLayer(service);

  const { mutate, isPending } = useMutation({
    mutationKey: ["remove-style", { service, styleValue }],
    mutationFn: async () =>
      StylingService.deleteStyle(layer, service, styleValue),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["styles", { stylingId, data: layer }]
      });
    }
  });

  const handleCopy = async () => {
    try {
      const style = await StylingService.getStyleInfo(
        layer,
        service,
        styleValue
      );
      const sld = await StylingService.getSld(service, style);

      setValue(`${stylingId}.options.bkpSld`, sld);
      setValue(`${stylingId}.options.currentSld`, sld);
      setValue(`${stylingId}.options.currentSldInfo`, style);

      setValue(`${stylingId}.options.newStyle`, {
        name: `${styleValue}_copia`,
        title: "Cópia de " + styleValue,
        sld
      });
      changeStep(CREATE_STYLE);
    } catch (e) {
      toast({
        title: "Erro ao copiar estilo",
        duration: 2000,
        variant: "destructive"
      })
    }
  };

  const isDisabled = isPending;

  return (
    <>
      <div className="h-[50px] flex justify-between items-center p-2">
        <SlLayers size={24} />
        <p>Estilos</p>
        <div
          className="p-1 bg-Primary-50 rounded cursor-pointer"
          onClick={() => toggleSub(StylingBoard.displayName)}
        >
          <IoMdClose size={24} />
        </div>
      </div>
      <div>
        {canManageStyles && step === CHANGE_STYLE && (
          <Button
            disabled={isDisabled}
            className={cn(styleValue ? "rounded-e-none" : "")}
            onClick={() => changeStep(CREATE_STYLE)}
          >
            Novo
          </Button>
        )}
        {canManageStyles && step === CHANGE_STYLE && styleValue && (
          <Button
            className="rounded-none"
            disabled={isDisabled}
            onClick={() => changeStep(EDIT_STYLE)}
          >
            Editar
          </Button>
        )}
        {canManageStyles && step === CHANGE_STYLE && styleValue && (
          <Button
            className="rounded-none"
            disabled={isDisabled}
            onClick={handleCopy}
          >
            Copiar
          </Button>
        )}
        {canManageStyles && step === CHANGE_STYLE && styleValue && (
          <Button
            className="rounded-s-none"
            disabled={isDisabled}
            onClick={() => mutate()}
          >
            Excluir
          </Button>
        )}
        {[EDIT_STYLE, CREATE_STYLE].includes(step) && (
          <Button
            disabled={isDisabled}
            onClick={() => changeStep(CHANGE_STYLE)}
          >
            Voltar
          </Button>
        )}
      </div>
    </>
  );
}
