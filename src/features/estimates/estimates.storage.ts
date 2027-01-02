import type { EstimatePreviewData, EstimateRecord } from "./estimate.types";

const ESTIMATES_STORAGE_KEY = "allen_car_estimates";

export function getSavedEstimates(): EstimateRecord[] {
  const storedEstimates = localStorage.getItem(ESTIMATES_STORAGE_KEY);

  if (!storedEstimates) {
    return [];
  }

  const estimates: unknown = JSON.parse(storedEstimates);

  if (!Array.isArray(estimates) || !estimates.every(isEstimateRecord)) {
    throw new Error("Saved estimates have an invalid format.");
  }

  return estimates;
}

export function saveEstimateLocally(
  data: EstimatePreviewData,
  backupId?: string,
): EstimateRecord {
  const estimates = getSavedEstimates();
  const estimate: EstimateRecord = {
    ...data,
    id: backupId ?? `EST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    ESTIMATES_STORAGE_KEY,
    JSON.stringify([
      estimate,
      ...estimates.filter((savedEstimate) => savedEstimate.id !== estimate.id),
    ]),
  );

  return estimate;
}

export function removeSavedEstimateLocally(estimateId: string): void {
  const estimates = getSavedEstimates();

  localStorage.setItem(
    ESTIMATES_STORAGE_KEY,
    JSON.stringify(
      estimates.filter((estimate) => estimate.id !== estimateId),
    ),
  );
}

function isEstimateRecord(value: unknown): value is EstimateRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Partial<EstimateRecord>;

  return (
    typeof record.id === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.clientName === "string" &&
    typeof record.address === "string" &&
    typeof record.contactNo === "string" &&
    typeof record.carModel === "string" &&
    typeof record.plateNo === "string" &&
    Array.isArray(record.services) &&
    typeof record.subtotal === "number" &&
    typeof record.discount === "number" &&
    typeof record.total === "number" &&
    typeof record.notes === "string" &&
    typeof record.preparedBy === "string" &&
    typeof record.estimateDate === "string"
  );
}
