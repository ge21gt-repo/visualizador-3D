import { useQuery } from "@tanstack/react-query";
import { XMLParser } from "fast-xml-parser";
import { useCatalogS } from "../../store/catalogStore";
import { client } from "../../store/mapContextStore";
import { WebServices } from "../../service/geo.service";
import { CSWObject } from "../ui/Catalog/interface";
import { useLayer } from "../layer-painel/components/folder/hook";

interface CatalogProps {
  currentPage: number;
  pageSize?: number;
  filter: string;
  subject: string[];
  isFetch?: boolean;
}

export const useCatalog = ({
  currentPage,
  filter,
  pageSize,
  subject,
}: CatalogProps) => {
  const catalog = useCatalogS();
  const catalogActive = catalog.filter((item) => item.active);

  const cswOptions = {
    currentPage,
    pageSize,
    filter,
    subject,
  }

  const layer = useLayer({
    type: catalogActive[0].type,
    url: catalogActive[0].url,
    username: catalogActive[0]?.username,
    password: catalogActive[0]?.password,
    ...(catalogActive[0].type === "csw" && cswOptions)
  })

  return layer;
};
