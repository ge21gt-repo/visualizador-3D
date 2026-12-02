import { useQueries, useQueryClient } from "@tanstack/react-query";
import { APPLICATION, CONTEXT_URL, ContextItem } from "../ContextItem";
import { httpClient } from "../../../service/api";

type ContextProps = {
  id: string;
  title: string;
  application: string;
  creation: string;
  lastModification: string;
  changedBy: string;
  context: string;
};

type ContextListProps = {
  contexts: ContextProps[];
  onContextClick?: (context: unknown) => void;
  onToggleFavorite?: (contextId: string) => void;
  isFavorite?: (contextId: string) => boolean;
};

export const ContextList: React.FC<ContextListProps> = ({
  contexts,
  onContextClick,
  onToggleFavorite,
  isFavorite,
}) => {
  const queryClient = useQueryClient();
  
  const contextQueries = useQueries({
    queries: contexts
      ? contexts.map((context: ContextProps) => ({
          queryKey: ["context", context.id],
          queryFn: () =>
            httpClient.get(
              `${CONTEXT_URL}/api/contexto/${APPLICATION}/${context.id}`,
            ),
        }))
      : [],
  });

  if (!contextQueries) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {contextQueries.map((contextItem, index) => {
        const contextId = contextItem?.data?.data?.id || contexts[index]?.id;
        
        return (
          <ContextItem
            key={contextId}
            queryClient={queryClient}
            idContext={contextId}
            context={contextItem?.data?.data}
            onClick={onContextClick}
            onToggleFavorite={onToggleFavorite}
            isFavorite={isFavorite ? isFavorite(contextId) : false}
          />
        );
      })}
    </div>
  );
};