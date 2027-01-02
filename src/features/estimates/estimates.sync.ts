import axios from "axios";
import { createEstimate } from "../../api/endpoints/estimates.api";
import {
  getSavedEstimates,
  removeSavedEstimateLocally,
} from "./estimates.storage";

let pendingSync: Promise<void> | null = null;

export function isBackendValidationError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const responseData: unknown = error.response?.data;

  return (
    error.response?.status === 400 ||
    error.response?.status === 422 ||
    (typeof responseData === "object" &&
      responseData !== null &&
      "success" in responseData &&
      responseData.success === false &&
      "errors" in responseData &&
      typeof responseData.errors === "object" &&
      responseData.errors !== null)
  );
}

export function getBackendErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data;

    if (
      typeof responseData === "object" &&
      responseData !== null &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message;
    }
  }

  return error instanceof Error ? error.message : "The backend rejected the estimate.";
}

export function syncPendingEstimates(): Promise<void> {
  if (pendingSync) {
    return pendingSync;
  }

  pendingSync = syncSavedEstimates().finally(() => {
    pendingSync = null;
  });

  return pendingSync;
}

async function syncSavedEstimates(): Promise<void> {
  let firstValidationError: unknown;

  for (const estimate of getSavedEstimates()) {
    try {
      await createEstimate(estimate);
    } catch (error) {
      if (isBackendValidationError(error)) {
        removeSavedEstimateLocally(estimate.id);
        firstValidationError ??= error;
        continue;
      }

      throw error;
    }

    removeSavedEstimateLocally(estimate.id);
  }

  if (firstValidationError) {
    throw firstValidationError;
  }
}
