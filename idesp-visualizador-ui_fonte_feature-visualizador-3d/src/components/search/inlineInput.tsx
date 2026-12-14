import { useFormContext } from "react-hook-form";
import { Input } from "../ui/input";
import debounce from "debounce";
import { useMemo } from "react";
import { useCoordinateActions } from "../../store/coordinateStore";

// Campo de busca por endereço / rua / bairro / município. Digitou 3+ letras,
// espera ~0,4 s e consulta; Enter consulta na hora.
export function InlineInput({ actions }: { actions?: React.ReactNode }) {
  const form = useFormContext();
  const { setFocus } = useCoordinateActions();
  const input = form.register("search");

  const atualiza = useMemo(
    () =>
      debounce((valor: string) => {
        form.setValue("search", valor);
      }, 400),
    [form]
  );

  return (
    <div className="flex w-96 rounded-lg bg-background">
      <div className="w-full">
        <Input
          className="w-full border-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          type="text"
          autoComplete="off"
          onFocus={() => setFocus(true)}
          name={input.name}
          ref={input.ref}
          onBlur={input.onBlur}
          onChange={(e) => atualiza(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              atualiza.clear();
              form.setValue("search", (e.target as HTMLInputElement).value);
            }
          }}
          placeholder="Rua, endereço, bairro ou município"
        />
      </div>
      <div className="flex items-center justify-center gap-4 px-2">
        {actions}
      </div>
    </div>
  );
}
