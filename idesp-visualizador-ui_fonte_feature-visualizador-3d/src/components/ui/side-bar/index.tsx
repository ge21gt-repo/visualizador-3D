import { useFormContext } from "react-hook-form";
import { httpResponseType } from "../../../service/mock/context-map";
import { Render } from "../../../utils/render-components";
import { cn } from "../../../utils/cn";
import { ContextInfoBtn } from "./actions/context-info";
import { useMapType } from "../../Map/leaflet";

export function RenderActions({ actions = [] as string[] }) {
  return actions.map((action) => <Render component={action} />);
}

// No modo 3D a barra lateral fica só com o que funciona lá: voltar para o 2D
// (globo), o controle de tempo que vem junto dele, e as duas ferramentas 3D.
// As demais (desenho, régua, impressão, perfil, anotações, upload, compartilhar)
// são feitas para o Leaflet e não têm efeito no globo, então ficam escondidas
// enquanto o 3D está ativo — no 2D nada muda.
const ACOES_NO_3D = ["CesiumToggle", "Info3DBtn", "SelecaoPotencialBtn"];

export const SideBar = () => {
  const form = useFormContext<httpResponseType>();
  const sideContext = form.watch("sideBar") as any;
  const type = useMapType();

  if (!sideContext) return null;

  const acoesDoMeio: string[] = type.isCesium
    ? (sideContext?.actions?.middle ?? []).filter((acao: string) =>
        ACOES_NO_3D.includes(acao)
      )
    : sideContext?.actions?.middle;

  return (
    <div
      className={cn(
        "absolute left-0 flex h-full w-fit flex-col gap-4 rounded-r-2xl bg-[#E9E6DD] p-1 z-40",
        sideContext?.withoutLateral ? "hidden" : ""
      )}
    >
      {/* LOGO */}
      <div className="text-black">
        <img src={sideContext?.logo} alt="" />
      </div>
      {/* PLUGINS */}
      <div className="flex h-28 flex-grow flex-col items-center justify-center overflow-y-auto">
        <RenderActions actions={sideContext?.actions?.top} />
      </div>
      <hr className="my-2 border-dotted border-[#DCD8CB]" />
      <div className="flex h-full flex-grow flex-col overflow-y-auto">
        <RenderActions actions={acoesDoMeio} />
        {!type.isCesium &&
          !sideContext?.actions?.middle?.includes?.("ContextInfoBtn") && (
            <ContextInfoBtn />
          )}
      </div>

      {/* <MenuItens /> */}

      {/* USER MENU */}
      <hr className="my-2 border-t-2 border-[#DCD8CB]" />
      <div className="flex flex-col">
        <RenderActions actions={sideContext?.actions?.bottom} />
      </div>

      {/* <UserMenu /> */}
    </div>
  );
};
