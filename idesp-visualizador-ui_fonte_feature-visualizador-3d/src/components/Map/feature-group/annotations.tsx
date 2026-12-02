import { useFormContext } from "react-hook-form";
import { useKc } from "../../../service/auth/useKc";
import { IconsMapPreview } from "../../layer-painel/components/tabs/annotations/create-edit/icons-selector";
import { useMapType } from "../leaflet";

export const usePlugin = (pluginName: string) => {
  const form = useFormContext();

  const ctx = form.watch("sideBar.actions.middle") ?? [];
  return ctx?.includes(pluginName);
};

export function FeatureAnnotations(props: any) {
  const { isAuthenticaded } = useKc();
  const { isCesium } = useMapType();

  const enabled = usePlugin("AnnotationsBtn");
  if (!enabled) return null;

  if (isCesium || !isAuthenticaded) {
    return null;
  }

  return <IconsMapPreview {...props} />;
}
