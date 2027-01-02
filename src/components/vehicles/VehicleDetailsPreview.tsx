import { CalendarDays, CarFront, Pencil, UserRound, X } from "lucide-react";
import { useState } from "react";

import logo from "../../assets/images/logo-white.png";
import type { VehicleRecord } from "../../api/endpoints/vehicles.api";

type VehicleDetailsPreviewProps = {
  vehicle: VehicleRecord;
  onClose: () => void;
  onEdit: () => void;
};

export function VehicleDetailsPreview({
  vehicle,
  onClose,
  onEdit,
}: VehicleDetailsPreviewProps) {
  const [closing, setClosing] = useState(false);

  const closeWithAnimation = (callback: () => void) => {
    if (closing) {
      return;
    }

    setClosing(true);
    window.setTimeout(callback, 300);
  };

  const formatDate = (date: string) => {
    if (!date) {
      return "—";
    }

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleDateString([], {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(amount);

  return (
    <>
      <div className="fixed inset-0 z-[60]">
        <button
          type="button"
          onClick={() => closeWithAnimation(onClose)}
          aria-label="Close vehicle details"
          className={`absolute inset-0 bg-slate-900/40 ${
            closing
              ? "animate-[fadeOut_300ms_ease-in_forwards]"
              : "animate-[fadeIn_300ms_ease-out_forwards]"
          }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="vehicle-preview-title"
          className={`absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col border-l-4 border-primary bg-white shadow-2xl ${
            closing
              ? "animate-[slideOut_300ms_ease-in_forwards]"
              : "animate-[slideIn_300ms_ease-out_forwards]"
          }`}
        >
          <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <img src={logo} alt="" className="h-6 w-6 object-contain" />
              </div>
              <div className="min-w-0">
                <h2
                  id="vehicle-preview-title"
                  className="truncate text-lg font-bold text-primary"
                >
                  Vehicle Record Preview
                </h2>
                <p className="truncate text-xs text-slate-500">
                  Vehicle and service information
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => closeWithAnimation(onClose)}
              disabled={closing}
              aria-label="Close preview"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <section className="rounded-xl border border-slate-200 p-4">
              <div className="mb-4 flex items-center gap-2">
                <CarFront className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold text-slate-800">
                  Vehicle Information
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                <PreviewField
                  label="Plate Number"
                  value={vehicle.data.plateNumber}
                />
                <PreviewField label="Year" value={vehicle.data.year || "—"} />
                <PreviewField label="Make" value={vehicle.data.make} />
                <PreviewField label="Model" value={vehicle.data.model} />
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <div className="mb-4 flex items-center gap-2">
                <UserRound className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold text-slate-800">
                  Owner Information
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <PreviewField label="Owner" value={vehicle.data.ownerName} />
                <PreviewField
                  label="Contact Number"
                  value={vehicle.data.contactNumber}
                />
                <div className="sm:col-span-2">
                  <PreviewField label="Address" value={vehicle.data.address} />
                </div>
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Service History
                  </h3>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  {vehicle.data.services.length}{" "}
                  {vehicle.data.services.length === 1 ? "service" : "services"}
                </span>
              </div>

              {vehicle.data.services.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                  No service records for this vehicle.
                </div>
              ) : (
                <div className="space-y-3">
                  {vehicle.data.services.map((service, index) => {
                    const partsTotal = service.parts.reduce(
                      (total, part) =>
                        total + part.quantity * (part.price ?? 0),
                      0,
                    );

                    return (
                      <article
                        key={service.id}
                        className="overflow-hidden rounded-xl border border-slate-200"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3">
                          <div>
                            <h4 className="text-sm font-semibold text-slate-800">
                              Service {vehicle.data.services.length - index}
                            </h4>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {formatDate(service.serviceDate)}
                            </p>
                          </div>
                          <p className="text-xs font-medium text-slate-600">
                            Technician: {service.technician || "—"}
                          </p>
                        </div>

                        <div className="space-y-4 p-4">
                          <div>
                            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                              Service Performed
                            </p>
                            <p className="whitespace-pre-wrap break-words text-sm text-slate-700">
                              {service.servicePerformed || "—"}
                            </p>
                          </div>

                          <div>
                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                              Parts
                            </p>
                            {service.parts.length === 0 ? (
                              <p className="text-sm text-slate-500">
                                No parts recorded.
                              </p>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full min-w-[400px] text-sm">
                                  <thead>
                                    <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                                      <th className="py-2 pr-3 font-medium">
                                        Part
                                      </th>
                                      <th className="px-3 py-2 text-right font-medium">
                                        Qty
                                      </th>
                                      <th className="px-3 py-2 text-right font-medium">
                                        Unit Price
                                      </th>
                                      <th className="py-2 pl-3 text-right font-medium">
                                        Amount
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {service.parts.map((part) => (
                                      <tr
                                        key={part.id}
                                        className="border-b border-slate-50 last:border-0"
                                      >
                                        <td className="py-2 pr-3 text-slate-700">
                                          {part.name || "Unnamed part"}
                                        </td>
                                        <td className="px-3 py-2 text-right text-slate-600">
                                          {part.quantity}
                                        </td>
                                        <td className="px-3 py-2 text-right text-slate-600">
                                          {formatCurrency(part.price ?? 0)}
                                        </td>
                                        <td className="py-2 pl-3 text-right font-medium text-slate-700">
                                          {formatCurrency(
                                            part.quantity * (part.price ?? 0),
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                  <tfoot>
                                    <tr>
                                      <td
                                        colSpan={3}
                                        className="pt-2 text-right text-xs font-semibold text-slate-500"
                                      >
                                        Parts Total
                                      </td>
                                      <td className="pt-2 pl-3 text-right text-sm font-bold text-slate-800">
                                        {formatCurrency(partsTotal)}
                                      </td>
                                    </tr>
                                  </tfoot>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <footer className="flex shrink-0 gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={() => closeWithAnimation(onClose)}
              disabled={closing}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => closeWithAnimation(onEdit)}
              disabled={closing}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#002766] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#001d4d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil className="h-4 w-4" />
              Edit Record
            </button>
          </footer>

          {/* Spaces */}
          <div className="shrink-0 border-t h-20 border-slate-200 bg-white px-6 py-4"></div>
        </aside>
      </div>

      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateX(100%);
            }
            to {
              transform: translateX(0);
            }
          }

          @keyframes slideOut {
            from {
              transform: translateX(0);
            }
            to {
              transform: translateX(100%);
            }
          }

          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }

          @keyframes fadeOut {
            from {
              opacity: 1;
            }
            to {
              opacity: 0;
            }
          }
        `}
      </style>
    </>
  );
}

function PreviewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}
