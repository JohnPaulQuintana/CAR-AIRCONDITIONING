import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarDays,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Search,
  UserRound,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";

import type { VehicleRecord } from "../../../api/endpoints/vehicles.api";
import { VehicleDetailsDrawer } from "../../../components/vehicles/VehicleDetailsDrawer";
import { VehicleDetailsPreview } from "../../../components/vehicles/VehicleDetailsPreview";
import { useVehicles } from "../../../hooks/useVehicles";

export const Route = createFileRoute("/_authenticated/vehicles/records")({
  component: VehicleRecordsPage,
});

function VehicleRecordsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleRecord | null>(
    null,
  );
  const [previewVehicle, setPreviewVehicle] = useState<VehicleRecord | null>(
    null,
  );

  const pageSize = 10;

  const { data, isLoading, isFetching, isError } = useVehicles(
    page,
    pageSize,
    search,
  );

  const vehicles = data?.data ?? [];

  const parseServices = (value?: string) => {
    if (!value) return [];

    return value
      .split(/,(?![^(]*\))/)
      .map((service) => service.trim())
      .filter(Boolean);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 800);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const formatDate = (date: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "—"
      : parsedDate.toLocaleDateString([], {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
  };

  return (
    <>
      <section className="mx-auto mt-2 max-w-7xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CarFront className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Vehicle Records
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Find a vehicle and review its service history.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">
                All vehicles
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {data?.total ?? 0}{" "}
                {(data?.total ?? 0) === 1 ? "vehicle" : "vehicles"} registered
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search by plate number..."
                  aria-label="Search vehicles by plate number"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>
              <div className="hidden shrink-0 items-center gap-2 text-xs font-medium text-slate-500 sm:flex">
                <Clock3 className="h-4 w-4" />
                {isFetching ? "Updating..." : "Vehicle list"}
              </div>
            </div>
          </div>

          <div className="space-y-3 bg-slate-50/60 p-4 sm:p-5">
            {isLoading ? (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
                Loading vehicle records...
              </div>
            ) : isError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-white px-4 py-12 text-center text-sm text-red-600"
              >
                Failed to load vehicle records.
              </div>
            ) : vehicles.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
                No vehicle records found.
              </div>
            ) : (
              vehicles.map((vehicle) => {
                const latestService = vehicle.data.services?.[0];
                const serviceTags = parseServices(
                  latestService?.servicePerformed,
                );

                return (
                  <article
                    key={vehicle.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-primary/25 hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                          <CarFront className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">
                              {vehicle.data.make} {vehicle.data.model}
                            </h3>
                            {vehicle.data.year && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                                {vehicle.data.year}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 inline-flex rounded-md bg-primary/5 px-2 py-1 text-xs font-bold tracking-wide text-primary">
                            {vehicle.data.plateNumber}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPreviewVehicle(vehicle)}
                        aria-label={`View details for ${vehicle.data.plateNumber}`}
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#001d4d] sm:w-auto"
                      >
                        <Eye className="h-4 w-4" />
                        View details
                      </button>
                    </div>

                    <div className="grid gap-4 border-t border-slate-100 px-4 py-4 sm:grid-cols-3 sm:px-5">
                      <div className="flex min-w-0 items-start gap-3">
                        <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Owner
                          </p>
                          <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                            {vehicle.data.ownerName || "—"}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {vehicle.data.contactNumber || "No contact number"}
                          </p>
                        </div>
                      </div>

                      <div className="flex min-w-0 items-start gap-3">
                        <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Service history
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {vehicle.data.services?.length ?? 0}{" "}
                            {(vehicle.data.services?.length ?? 0) === 1
                              ? "service"
                              : "services"}
                          </p>
                          <p className="text-xs text-slate-500">
                            Latest:{" "}
                            {latestService
                              ? formatDate(latestService.serviceDate)
                              : "No service recorded"}
                          </p>
                        </div>
                      </div>

                      <div className="flex min-w-0 items-start gap-3">
                        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Added to records
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {formatDate(vehicle.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Latest service performed
                      </p>
                      {serviceTags.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {serviceTags.map((service, index) => (
                            <span
                              key={`${service}-${index}`}
                              className="rounded-md border border-primary/10 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary"
                            >
                              {service}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No service description available.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-sm text-slate-500">
              Page {data?.page ?? page} of {data?.total_pages ?? 0}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={!data || page >= data.total_pages || isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {previewVehicle && (
        <VehicleDetailsPreview
          vehicle={previewVehicle}
          onClose={() => setPreviewVehicle(null)}
          onEdit={() => {
            setSelectedVehicle(previewVehicle);
            setPreviewVehicle(null);
          }}
        />
      )}

      <VehicleDetailsDrawer
        open={selectedVehicle !== null}
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
      />
    </>
  );
}
