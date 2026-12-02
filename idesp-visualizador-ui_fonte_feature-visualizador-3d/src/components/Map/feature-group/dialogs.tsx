import { useKc } from "../../../service/auth/useKc";
import { IconsMapPreview } from "../../layer-painel/components/tabs/dialog/create-edit/icons-selector";
import { useMapType } from "../leaflet";
import { usePlugin } from "./annotations";

export function FeatureDialogs(props: any) {
  const { isAuthenticaded } = useKc();
  const { isCesium } = useMapType();
  const enabled = usePlugin("DialogBtn");
  if (!enabled) return null;

  if (isCesium || !isAuthenticaded) {
    return null;
  }

  return <IconsMapPreview {...props} />;
}
