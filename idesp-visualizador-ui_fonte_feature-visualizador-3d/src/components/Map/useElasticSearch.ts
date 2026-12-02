import { useQuery } from "@tanstack/react-query";
import { client } from "../../store/mapContextStore";
import { httpClient } from "../../service/api";

export const useElasticSearch = () => {
  return useQuery(
    {
      queryKey: ["topics"],
      queryFn: async () => {
        const response = await httpClient.post(
          `${import.meta.env.VITE_IDESP_URL}geonetwork/srv/api/search/records/_search`,
          {
            size: 0,
            track_total_hits: true,

            aggs: {
              "cl_topic.key": {
                terms: {
                  field: "cl_topic.key",
                  size: 100,
                },
              },
            },
          },
        );
        return response.data;
      },
    },
    client,
  );
};

export const useAllKeyWords = () => {
  return useQuery(
    {
      queryKey: ["keyKwords"],
      queryFn: async () => {
        const response = await httpClient.post(
          `${import.meta.env.VITE_IDESP_URL}geonetwork/srv/api/search/records/_search`,
          {},
        );
        return response.data;
      },
    },
    client,
  );
};
