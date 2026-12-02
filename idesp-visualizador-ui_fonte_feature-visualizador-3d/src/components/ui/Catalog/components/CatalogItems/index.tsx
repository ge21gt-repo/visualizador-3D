"use client";
import { useEffect, useState } from "react";
import { Card, getIdentifier } from "../Card";
import { Pagination } from "antd";
import "./style.css";
import { useCatalogS, usePageItens } from "../../../../../store/catalogStore";
import {
  useKeyWordFilter,
  useTopicFilter
} from "../../../../../store/filterCatalogStore";
import { useCatalog } from "../../../../Map/useCatalog";
import {
  getAbstract,
  getTitle
} from "../../../../layer-painel/components/folder/folder-item";

type CatalogItemsProps = {
  debouncedFilter: any;
  shouldFetch?: boolean;
  search: string;
};

function filter(list = [], search = "") {
  return list?.filter?.((i) =>
    JSON.stringify(i).toLowerCase().includes(search.toLowerCase())
  );
}

export const CatalogItems: React.FC<CatalogItemsProps> = ({
  debouncedFilter,
  shouldFetch,
  search
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const selectedTopic = useTopicFilter();
  const selectedKeywords = useKeyWordFilter();
  const pageItens = usePageItens();
  const catalog = useCatalogS();
  const catalogActive = catalog.find((item) => item.active);

  const { data, isLoading, isError } = useCatalog({
    currentPage,
    pageSize: pageItens,
    filter: debouncedFilter,
    subject: [...selectedTopic, ...selectedKeywords],
    isFetch: shouldFetch
  });

  useEffect(() => {
    if (currentPage !== 1) setCurrentPage(1);
  }, [search, catalogActive]);

  const dataList = filter(
    (catalogActive?.type === "ows" ? data?.["Layer"] : data) ?? [],
    search
  );
  if (isLoading)
    return (
      <div className="p-2 text-lg text-Neutral-900">
        Carregando catálogos...
      </div>
    );
  if (isError)
    return (
      <div className="p-2 text-lg text-Neutral-900">
        Houve um erro ao carregar as camadas
      </div>
    );
  const resultsMatched =
    catalogActive?.type == "csw"
      ? data?.["csw:GetRecordsResponse"]?.["csw:SearchResults"][
          "$numberOfRecordsMatched"
        ]
      : dataList?.length;

  const originalList =
    data?.["csw:GetRecordsResponse"]?.["csw:SearchResults"]?.["csw:Record"];

  const displayedData =
    catalogActive?.type == "csw"
      ? (originalList?.length ? originalList : [originalList])
      : dataList?.slice?.(
          (currentPage - 1) * pageItens,
          currentPage * pageItens
        );

  const handlePageChange = (page: any) => {
    setCurrentPage(page);
  };

  if (resultsMatched == 0 || (!originalList && !dataList))
    return (
      <div className="text-Neutral-900"> Nenhum catálogo encontrado. </div>
    );

  const newTotal = pageItens * 5 > resultsMatched ? resultsMatched :  5 * pageItens;

  return (
    <div className="flex flex-col h-full justify-between items-center w-full">
      <div className="flex flex-col items-center text-justify overflow-y-auto w-full">
        {displayedData?.map?.((item: any) => (
          <Card
            key={getIdentifier(item?.["dc:identifier"]) ?? item?.id}
            title={getIdentifier(getTitle(item))}
            description={getIdentifier(getAbstract(item))}
            metadata={item}
          />
        ))}
      </div>
      <Pagination
        className="mt-2"
        current={currentPage}
        showLessItems
        size="small"
        total={newTotal}
        onChange={handlePageChange}
        pageSize={pageItens}
      />
    </div>
  );
};

function getAttributeByValue(list = [], getter: string): string {
  return list?.filter
    ? list?.filter(
        (i: { [x: string]: string }) => i["$name"] === getter
      )?.[0]?.["#text"]
    : "";
}
