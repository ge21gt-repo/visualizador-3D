import { Button, Tooltip } from "antd";
import { PropsWithChildren } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { useFormContext } from "react-hook-form";

interface CatalogAddMapBtnProps {
  url?: string | null;
  handleAddToMap: () => void;
  loading: boolean;
}

export function CatalogAddMapBtn({
  url,
  handleAddToMap,
  loading,
}: PropsWithChildren<CatalogAddMapBtnProps>) {
  const form = useFormContext();

  const isHome = form.getValues("sideBar.withoutLateral")
  const text = isHome ? "Visualizar" : "Adicionar ao mapa";
  
  if (!url) return null;

  return (
    <Tooltip title={url} mouseEnterDelay={2} placement="left">
      <Button
        size="small"
        className="cardBtn text-sm text-Secondary-700"
        onClick={handleAddToMap}
      >
        {loading ? (
          "Adicionando..."
        ) : (
          <>
            <PlusOutlined /> {text}
          </>
        )}
      </Button>
    </Tooltip>
  );
}
