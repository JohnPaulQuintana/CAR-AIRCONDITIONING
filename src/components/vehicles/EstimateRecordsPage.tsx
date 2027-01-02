import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, FileText, Plus, Search, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import { getEstimates } from "../../api/endpoints/estimates.api";
import EstimatePreview from "./EstimatePreview";
import type { EstimateRecord } from "../../features/estimates/estimate.types";
import { getSavedEstimates } from "../../features/estimates/estimates.storage";
import {
  getBackendErrorMessage,
  syncPendingEstimates,
} from "../../features/estimates/estimates.sync";

const PAGE_SIZE = 5;
const EMPTY_ESTIMATES: EstimateRecord[] = [];
const ESTIMATE_VALIDITY_DAYS = 30;

function getEstimateValidity(estimateDate: string) {
  const issuedDate = new Date(estimateDate);

  if (Number.isNaN(issuedDate.getTime())) {
    return { status: "unknown" as const, label: "Date unavailable" };
  }

  const expiresOn = new Date(
    issuedDate.getFullYear(),
    issuedDate.getMonth(),
    issuedDate.getDate() + ESTIMATE_VALIDITY_DAYS,
  );
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return {
    status: today <= expiresOn ? ("valid" as const) : ("expired" as const),
    label: `${today <= expiresOn ? "Until" : "Expired"} ${expiresOn.toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`,
  };
}

function EstimateValidity({ estimateDate }: { estimateDate: string }) {
  const validity = getEstimateValidity(estimateDate);
  const statusLabel =
    validity.status === "valid"
      ? "Valid"
      : validity.status === "expired"
        ? "Expired"
        : "Unknown";
  const statusClass =
    validity.status === "valid"
      ? "bg-emerald-50 text-emerald-700"
      : validity.status === "expired"
        ? "bg-rose-50 text-rose-700"
        : "bg-slate-100 text-slate-600";

  return (
    <div className="text-right">
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}
      >
        {statusLabel}
      </span>
      <p className="mt-1 text-xs text-slate-500">{validity.label}</p>
    </div>
  );
}

export default function EstimateRecordsPage() {
  const [savedEstimateState, setSavedEstimateState] = useState(() => {
    try {
      return { records: getSavedEstimates(), error: "" };
    } catch (error) {
      return {
        records: EMPTY_ESTIMATES,
        error:
          error instanceof Error
            ? error.message
            : "Saved estimates could not be loaded.",
      };
    }
  });
  const savedEstimates = savedEstimateState.records;
  const storageError = savedEstimateState.error;
  const [syncError, setSyncError] = useState("");
  const queryClient = useQueryClient();
  const {
    data: backendData,
    isLoading: backendLoading,
    isError: backendError,
  } = useQuery({
    queryKey: ["estimates"],
    queryFn: getEstimates,
    retry: false,
  });
  const backendEstimates = backendData ?? EMPTY_ESTIMATES;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedEstimate, setSelectedEstimate] =
    useState<EstimateRecord | null>(null);
  const localBackupIds = useMemo(
    () => new Set(savedEstimates.map((estimate) => estimate.id)),
    [savedEstimates],
  );

  useEffect(() => {
    let active = true;

    const refreshSavedEstimates = () => {
      try {
        setSavedEstimateState({ records: getSavedEstimates(), error: "" });
      } catch (error) {
        setSavedEstimateState({
          records: [],
          error:
            error instanceof Error
              ? error.message
              : "Saved estimates could not be loaded.",
        });
      }
    };

    void syncPendingEstimates()
      .then(() => {
        if (active) {
          setSyncError("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setSyncError(
            `Could not sync local estimate backups: ${getBackendErrorMessage(error)}`,
          );
        }
      })
      .finally(() => {
        if (active) {
          refreshSavedEstimates();
          void queryClient.invalidateQueries({ queryKey: ["estimates"] });
        }
      });

    return () => {
      active = false;
    };
  }, [queryClient]);

  const estimates = useMemo(() => {
    const query = search.trim().toLowerCase();
    const recordsById = new Map<string, EstimateRecord>();
    [
      ...backendEstimates,
      ...savedEstimates,
    ].forEach((estimate) => recordsById.set(estimate.id, estimate));
    const records = [...recordsById.values()];

    if (!query) {
      return records;
    }

    return records.filter((estimate) =>
      [
        estimate.id,
        estimate.clientName,
        estimate.contactNo,
        estimate.carModel,
        estimate.plateNo,
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [backendEstimates, savedEstimates, search]);

  const totalPages = Math.ceil(estimates.length / PAGE_SIZE);
  const visibleEstimates = estimates.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );
  const firstVisibleEstimate = estimates.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastVisibleEstimate = Math.min(page * PAGE_SIZE, estimates.length);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(amount);

  return (
    <>
      <section className="mx-auto mt-2 max-w-7xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#002766]/10">
                <FileText className="h-5 w-5 text-[#002766]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Job Estimate Records
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Estimates are valid for 30 days from the issue date.
                </p>
              </div>
            </div>

            <Link
              to="/vehicles/estimate"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#002766] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#001d4d] sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              New Estimate
            </Link>
          </div>

          <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">
                All Estimates
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {estimates.length}{" "}
                {estimates.length === 1 ? "estimate" : "estimates"}
                {search.trim() ? " found" : " available"}
              </p>
            </div>

            <div className="relative w-full sm:max-w-80 sm:flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search client, vehicle, or estimate..."
                aria-label="Search estimates"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#002766] focus:ring-2 focus:ring-[#002766]/10"
              />
            </div>
          </div>

          {storageError && (
            <p
              role="alert"
              className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:px-6"
            >
              Local estimate backups could not be loaded: {storageError}
            </p>
          )}
          {backendError && (
            <p
              role="status"
              className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:px-6"
            >
              Could not load estimates from the server. Showing available local
              backups.
            </p>
          )}
          {syncError && (
            <p
              role="status"
              className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:px-6"
            >
              {syncError}. Pending estimates remain available locally.
            </p>
          )}

          <div className="space-y-3 bg-slate-50/60 p-4 md:hidden">
            {visibleEstimates.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
                {backendLoading
                  ? "Loading estimates..."
                  : "No estimates match your search."}
              </div>
            ) : (
              visibleEstimates.map((estimate) => (
                <article
                  key={estimate.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all text-xs font-semibold text-[#002766]">
                        Estimate {estimate.id}
                      </p>
                      {localBackupIds.has(estimate.id) && (
                        <span className="mt-1 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          Local backup
                        </span>
                      )}
                      <h3 className="mt-2 break-words text-sm font-bold text-slate-900">
                        {estimate.clientName || "Unnamed client"}
                      </h3>
                      <p className="mt-0.5 break-words text-xs text-slate-500">
                        {estimate.contactNo || "No contact number"}
                      </p>
                    </div>
                    <p className="shrink-0 text-right text-sm font-bold text-slate-900">
                      {formatCurrency(estimate.total)}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Vehicle
                      </p>
                      <p className="mt-1 break-words text-sm font-medium text-slate-700">
                        {estimate.carModel || "No vehicle listed"}
                      </p>
                      <p className="break-words text-xs text-slate-500">
                        {estimate.plateNo || "No plate number"}
                      </p>
                    </div>
                    <div className="min-w-0 text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Estimate date
                      </p>
                      <p className="mt-1 break-words text-sm text-slate-600">
                        {estimate.estimateDate}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Status
                    </span>
                    <EstimateValidity estimateDate={estimate.estimateDate} />
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedEstimate(estimate)}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-[#002766]/20 bg-[#002766]/5 px-3 py-2.5 text-sm font-semibold text-[#002766] transition hover:bg-[#002766]/10"
                  >
                    View / Print
                  </button>
                </article>
              ))
            )}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Estimate
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Client
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Vehicle
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Total
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {estimates.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      {backendLoading
                        ? "Loading estimates..."
                        : "No estimates match your search."}
                    </td>
                  </tr>
                ) : (
                  visibleEstimates.map((estimate) => (
                    <tr
                      key={estimate.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-[#002766]">
                          {estimate.id}
                        </p>
                        {localBackupIds.has(estimate.id) && (
                          <span className="mt-1 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            Local backup
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {estimate.clientName || "Unnamed client"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {estimate.contactNo || "No contact number"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-700">
                          {estimate.carModel || "No vehicle listed"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {estimate.plateNo || "No plate number"}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {estimate.estimateDate}
                      </td>
                      <td className="px-6 py-4">
                        <EstimateValidity estimateDate={estimate.estimateDate} />
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-bold text-slate-800">
                        {formatCurrency(estimate.total)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedEstimate(estimate)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#002766] transition hover:bg-slate-50"
                        >
                          View / Print
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-center text-xs text-slate-500 sm:text-left">
              Showing {firstVisibleEstimate}–{lastVisibleEstimate} of{" "}
              {estimates.length} estimates
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                aria-label="Previous page"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>
              <span className="px-2 text-xs font-medium text-slate-600">
                Page {totalPages === 0 ? 0 : page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                aria-label="Next page"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {selectedEstimate && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-slate-900/60 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Estimate ${selectedEstimate.id}`}
        >
          <div className="mx-auto max-w-[900px]">
            <div className="sticky top-0 z-10 mb-3 flex justify-end py-1">
              <button
                type="button"
                onClick={() => setSelectedEstimate(null)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
            <EstimatePreview data={selectedEstimate} />
          </div>
        </div>
      )}
    </>
  );
}
