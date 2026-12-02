import * as React from "react";
import { Button, Input } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import SearchIcon from "../../assets/search.svg";
import { Select, Space, Drawer as DrawerAntd } from "antd";
import type { SelectProps } from "antd";
import "./style.css";
import Filter from "../../assets/filter.svg";
import { useFilterActions, useKeyWordFilter, useTopicFilter } from "../../../../../store/filterCatalogStore";
import {
  useAllKeyWords,
  useElasticSearch,
} from "../../../../Map/useElasticSearch";
import { TbFilterX } from "react-icons/tb";

type SearchCatalogProps = {
  shouldFetch: () => void;
};

export const SearchCatalog: React.FC<SearchCatalogProps> = ({
  shouldFetch,
}) => {
  const { control, setValue, watch } = useFormContext();
  const { data } = useElasticSearch();
  const { data: keyWords } = useAllKeyWords();
  const { setKeyWord, setTopic } = useFilterActions();

  const selectedKeyWords = useKeyWordFilter();
  const selectedTopics = useTopicFilter();

  const hasFilters = selectedKeyWords.length > 0 || selectedTopics.length > 0 || watch("search");

  const [open, setOpen] = React.useState(false);

  const onClose = React.useCallback(() => {
    setOpen(false);
  }, []);

  const optionsTopic: SelectProps["options"] = data?.aggregations?.[
    "cl_topic.key"
  ]?.buckets.map((topic: any) => ({
    value: topic.key,
    label: topic.key,
  }));

  const allKeyWords: SelectProps["options"] = keyWords?.hits?.hits
    .map((hit: any) => {
      return hit._source["th_otherKeywords-"]?.map((keyword: any) => ({
        value: keyword.default,
        label: keyword.default,
      }));
    })
    .flat()
    .filter(Boolean)
    .filter(
      (item: any, index: any, self: any) =>
        index ===
        self.findIndex(
          (t: any) => t.label === item.label && t.value === item.value
        )
    );

  const showDrawer = () => {
    setOpen(true);
  };

  const clearFilters = () => {
    setKeyWord([]);
    setTopic([]);
    setValue("search", "");
    shouldFetch();
  }

  return (
    <div className="flex gap-2 gap-y-2">
      <Controller
        name="search"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            placeholder="Pesquisar"
            type="text"
            className="italic-placeholder"
          />
        )}
      />
      {!!hasFilters && <Button title="Limpar" onClick={clearFilters}>
        <TbFilterX />
      </Button>}
      <Button
        title="Filtros"
        onClick={showDrawer}
        className="border-1 flex items-center border-[#C1C9D4] bg-Neutral-50"
      >
        <img src={Filter} alt="" />
      </Button>

      <DrawerAntd
        placement={"bottom"}
        closable={false}
        onClose={onClose}
        open={open}
        height={250}
      >
        <div className="mx-auto w-full max-w-sm">
          <div className="flex flex-col" style={{}}>
            <div className="p-4 pb-0">
              <div className="flex items-center justify-center space-x-2">
                <p className="w-1/2 p-2 text-lg text-Neutral-600">Tópicos:</p>
                <div className="w-1/2">
                  <Space
                    style={{
                      width: "100%",
                    }}
                    direction="vertical"
                  >
                    <Select
                      mode="multiple"
                      allowClear
                      style={{
                        width: "100%",
                      }}
                      value={selectedTopics}
                      placeholder="Selecione os tópicos"
                      options={optionsTopic}
                      onChange={setTopic}
                    />
                  </Space>
                </div>
              </div>
            </div>
            <div className="p-4 pb-0">
              <div className="flex items-center justify-center space-x-2">
                <p className="w-1/2 p-2 text-lg text-Neutral-600">
                  Palavras chave:
                </p>
                <div className="w-1/2">
                  <Space
                    style={{
                      width: "100%",
                    }}
                    direction="vertical"
                  >
                    <Select
                      mode="multiple"
                      allowClear
                      style={{
                        width: "100%",
                      }}
                      value={selectedKeyWords}
                      placeholder="Selecione as palavras chave"
                      options={allKeyWords}
                      onChange={setKeyWord}
                    />
                  </Space>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DrawerAntd>

      <Button
        title="Filtrar"
        onClick={() => shouldFetch()}
        style={{ backgroundColor: "#2D6986" }}
      >
        <img src={SearchIcon} alt="" />
      </Button>
    </div>
  );
};
