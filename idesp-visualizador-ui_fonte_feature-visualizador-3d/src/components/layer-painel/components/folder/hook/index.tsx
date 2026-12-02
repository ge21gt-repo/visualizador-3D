import { useQuery } from "@tanstack/react-query";
import { cswLayerType } from "../../../../../service/mock/context-map";
import { promiseAllSettled } from "../../../../../utils/cn";
import { ContextMapService } from "../../../../../service/context-map";
import { useKc } from "../../../../../service/auth/useKc";

export function useLayers(services: cswLayerType[]) {
  const kc = useKc();
  return useQuery({
    queryKey: ["service-capabilities-layer", services],
    queryFn: async () =>
      await promiseAllSettled(
        ...(services.map((s) => ContextMapService.getService(s, kc)) as any),
      ),
  });
}

function isStaleInfinity(service: any) {
  if (!service) return Infinity;
  return service.type === "drawer-ge-wfs" ? undefined : Infinity;
}

export function useLayer(service: any) {
  const kc = useKc();

  return useQuery({
    queryKey: ["service-capabilities-layer", service],
    queryFn: async () => ContextMapService.getService(service, kc),
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: isStaleInfinity(service),
  });
}
