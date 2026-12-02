import { useQuery } from "@tanstack/react-query";

const API_BASE_URL = import.meta.env.VITE_DOWNLOAD_API_URL;

export interface DownloadFolder {
  name: string;
}

export const GetDownloadFolders = () => {
  return useQuery({
    queryKey: ["download-bases", "folders"],
    queryFn: async (): Promise<DownloadFolder[]> => {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/folders`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!response.ok) {
        throw new Error("Failed to fetch folders");
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5,
  });
};
