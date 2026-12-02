import { useQuery } from "@tanstack/react-query";
import { httpResponse } from "../mock/context-map";
import { UseFormReturn } from "react-hook-form";
import { useEffect } from "react";

export class SearchService {
  private search: string;

  constructor(search: string) {
    this.search = search;
  }

  public async getValue() {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return httpResponse;
  }
}

export function GetSearch({ form }: { form: UseFormReturn }) {
  const valueSearch = form.watch("form-location-search.input");
  const search = new SearchService(valueSearch);

  const query = useQuery({
    queryKey: ["form-location-search", { search, valueSearch }],
    queryFn: search.getValue,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchInterval: false,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (query.data)
      form.setValue("form-location-search.httpResponse", query.data);
  }, [form, query.data]);

  return { ...query, data: form.watch() };
}
