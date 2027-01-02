import { apiClient } from "../client";

export async function downloadBusinessBackup(): Promise<Blob> {
  const response = await apiClient.get<Blob>("/reports/backup", {
    responseType: "blob",
  });

  return response.data;
}
