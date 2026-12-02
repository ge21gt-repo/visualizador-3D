import { Map } from "lucide-react";
import { useMemo } from "react";
import { Button } from "../../../button";
import { LAYER_KEY } from "../../../../layer-painel";
import { useFormContext } from "react-hook-form";

export function ViewLayerInMapBtn() {
  const { watch } = useFormContext();

  const layers = (watch("folders") ?? []).map((l) => l.layers).flat();
  const contextUrlRedirect = watch("sideBar.catalogNewMapUrl");
  const sessionLayers = useMemo(
    () => !!localStorage.getItem(LAYER_KEY),
    [layers]
  );

  const isHome = watch("sideBar.withoutLateral")
  const text = isHome ? "Adicionar ao mapa" : "Mapa";

  if (!sessionLayers || !contextUrlRedirect) return null;
  const navigate = () => {
    window.parent.location.href = contextUrlRedirect;
    return false;
  };
  return (
    <Button onClick={navigate} className="bg-red-500 hover:bg-red-600 w-full px-0 py-0">
      <Map /> {text}
    </Button>
  );
}
