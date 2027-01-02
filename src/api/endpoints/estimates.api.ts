import type {
  EstimatePreviewData,
  EstimateRecord,
} from "../../features/estimates/estimate.types";
import { apiClient } from "../client";

type BackendEstimateRecord = {
  id: number;
  data: EstimatePreviewData;
  created_at: string;
};

type BackendEstimatesResponse = {
  status: boolean;
  message: string;
  data: BackendEstimateRecord[];
};

export async function getEstimates(): Promise<EstimateRecord[]> {
  const response = await apiClient.get<BackendEstimatesResponse>("/estimates");

  if (!response.data.status) {
    throw new Error(response.data.message || "Estimates could not be loaded.");
  }

  return response.data.data.map(({ id, data, created_at }) => ({
    ...data,
    id: String(id),
    createdAt: created_at,
  }));
}

export async function createEstimate(
  data: EstimatePreviewData,
): Promise<void> {
  await apiClient.post("/estimates", data);
}
