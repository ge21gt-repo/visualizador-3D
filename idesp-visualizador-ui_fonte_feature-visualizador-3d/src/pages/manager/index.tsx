import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ContextList } from "../../components/ContextComponents/ContextList";
import {
  APPLICATION,
  CONTEXT_URL
} from "../../components/ContextComponents/ContextItem";
import { Spin, Checkbox } from "antd";
import { Link } from "react-router-dom";
import MapIcon from "./map-icon.png";
import { httpClient } from "../../service/api";
import { useKc } from "../../service/auth/useKc";
import { BASE_PATH } from "../../constants/base-path";
import { userPagination } from "../../hooks/useUserPagination";
import { SearchBar } from "../../components/SearchBar";
import { Header } from "../../components/header";
import { useEffect, useMemo } from "react";

interface Context {
  id: string;
  _id: string;
  favorite?: boolean;
}

export function ContextManager() {
  const { isAuthenticaded, hasResourceRole } = useKc();
  const { filter, showOnlyFavorites, handleFilter, toggleShowOnlyFavorites } = userPagination();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["contexts", { filter, isAuthenticaded }],
    queryFn: async () => {
      const { data } = await httpClient.get(
        `${CONTEXT_URL}/api/contexto/${APPLICATION}`,
        {
          params: {
            q: filter
          }
        }
      );
      return data;
    },
    //enabled: !!isAuthenticaded
  });

  useEffect(() => {
    if (isAuthenticaded) {
      queryClient.invalidateQueries({
        queryKey: ["contexts"],
        refetchType: 'all'
      });
    }
  }, [filter, queryClient, isAuthenticaded]);

  const filteredContexts = useMemo(() => {
    if (!data) return [];

    if (showOnlyFavorites) {
      return data.filter((context: Context) => context.favorite);
    }

    return data;
  }, [data, showOnlyFavorites]);

  return (
    <div className="h-screen w-screen">
      <Header />
      <div className="flex flex-col justify-center items-center">
        <div className="w-full max-w-6xl mb-5 pt-5 px-4">
          <div className="mb-4">
            <div className="search-box">
              <div>
                <SearchBar
                  placeholder="Digite o nome do contexto"
                  setSearch={handleFilter}
                />
              </div>
              <div className="favorite-filter">
                <Checkbox
                  checked={showOnlyFavorites}
                  onChange={toggleShowOnlyFavorites}
                  className="text-sm whitespace-nowrap"
                >
                  <h3 className="text-[17px] font-medium text-[#777]">Favoritos</h3>
                </Checkbox>
              </div>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-neutral-25 mt-20 flex h-full w-full justify-center">
            <Spin size="large" />
          </div>
        ) : (
          <div className="container h-full flex items-start gap-[10rem] pb-[50px]">
            {hasResourceRole("I_CONTEXTOS_CRIAR_CONTEXTO") && (
              <div className="flex flex-col items-center h-full gap-4 border-r-2 border-solid border-[#E4E7EC] p-14">
                <div className="text-center text-lg font-semibold text-[#39465B]">
                  Novo contexto
                </div>
                <Link
                  to={BASE_PATH}
                  className="flex h-[100px] w-[100px] flex-col items-center justify-center text-center font-semibold text-[#39465B] hover:scale-105 group-hover:text-primary"
                >
                  <img src={MapIcon} alt="" />
                </Link>
              </div>
            )}

            <div className="flex w-full h-full flex-wrap overflow-hidden items-center justify-start gap-4">
              {filteredContexts.length > 0 ? (
                <ContextList
                  contexts={filteredContexts}
                  onContextClick={undefined}
                />
              ) : showOnlyFavorites ? (
                <div className="flex flex-col items-center justify-center w-full py-20 text-gray-500">
                  <div className="text-lg font-medium mb-2">Nenhum contexto favorito encontrado</div>
                  <div className="text-sm">Marque alguns contextos como favoritos para vê-los aqui</div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center w-full py-20 text-gray-500">
                  <div className="text-lg font-medium mb-2">Nenhum contexto encontrado</div>
                  <div className="text-sm">Tente ajustar os filtros de pesquisa</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}