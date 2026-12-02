import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getGeom, uriBuilderByLocation } from "../../../utils/cn";
import { toast } from "../../ui/toast/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthService } from "../../../service/auth";
import { httpClient } from "../../../service/api";

export class ThemeService {
    async CreateGeometry(service: any, geometry: any) {
        const response = await httpClient.post(`${service.url}/${service.id}/geometry`, geometry, AuthService.getHeadersToken());
        if (!response) {
            throw new Error("something went wrong");
        }
        return response.data;
    }
    async GetThemeById(service: any) {
        const response = await httpClient.get(`${service.url}/${service.id}`, AuthService.getHeadersToken());
        if (!response) {
            throw new Error("something went wrong");
        }
        return response.data;
    }
}


const themeService = new ThemeService();

export function GetThemeById(service: any) {
    return useQuery({
        queryKey: ["theme-by-service-id", service],
        queryFn: async () => themeService.GetThemeById(service),
    });
}

export function useGeometries(service: any) {
    const location = useLocation();
    const themeId = useMemo(
        () => new URLSearchParams(location.search).get("themeId"),
        [location.search],
    );
    const navigate = useNavigate();
    const client = useQueryClient()
    const create = useCallback(
        async (geometry: GeoJSON.Geometry) => {
            try {
                const httpResponse = await themeService.CreateGeometry(service, {
                    geom: `(${getGeom(geometry)})`,
                });
                toast({
                    title: "Success",
                    description: "geometry created successfully",
                    variant: "default",
                });
                const url = uriBuilderByLocation(location, {
                    themeId: themeId!,
                    geomId: httpResponse.id,
                });
                navigate(url);
            } catch (error: any) {
                const url = uriBuilderByLocation(location, {
                    message: error?.response?.data?.message ?? "please check the form for errors",
                });
                navigate(url);
                toast({
                    title: "Error",
                    description: "please check the form for errors",
                    variant: "destructive",
                });
            } finally {
                client.invalidateQueries({
                    queryKey: ["service-capabilities-layer", service]
                })
            }
        },
        [service, location, themeId, navigate, client],
    );

    return {
        create,
    };
}

