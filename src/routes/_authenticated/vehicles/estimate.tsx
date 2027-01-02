import React, { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardList, Trash2, UserRound, Plus } from "lucide-react";
import EstimatePreview from "../../../components/vehicles/EstimatePreview";
import { createEstimate } from "../../../api/endpoints/estimates.api";
import type { EstimatePreviewData } from "../../../features/estimates/estimate.types";
import {
  getSavedEstimates,
  saveEstimateLocally,
} from "../../../features/estimates/estimates.storage";
import {
  getBackendErrorMessage,
  isBackendValidationError,
  syncPendingEstimates,
} from "../../../features/estimates/estimates.sync";

export const Route = createFileRoute("/_authenticated/vehicles/estimate")({
  component: JobEstimatePage,
});

type ServiceItem = {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
};

function JobEstimatePage() {
  const navigate = useNavigate();
  const [clientName, setClientName] = useState("");
  const [address, setAddress] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [carModel, setCarModel] = useState("");
  const [plateNo, setPlateNo] = useState("");

  const [services, setServices] = useState<ServiceItem[]>([
    { id: 1, description: "", quantity: 1, unitPrice: 0 },
  ]);

  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("");
  const [preparedBy, setPreparedBy] = useState("");
  const [saveError, setSaveError] = useState("");
  const [pendingBackupId, setPendingBackupId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [backendSaved, setBackendSaved] = useState(false);

  const MAX_SERVICES = 10;

  const estimateDate = new Date().toLocaleDateString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const subtotal = useMemo(
    () =>
      services.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
      ),
    [services],
  );

  const total = Math.max(0, subtotal - discount);

  const estimateData: EstimatePreviewData = {
    clientName,
    address,
    contactNo,
    carModel,
    plateNo,
    services,
    subtotal,
    discount,
    total,
    notes,
    preparedBy,
    estimateDate,
  };

  const saveEstimate = async () => {
    if (isSaving || backendSaved) {
      return;
    }

    setSaveError("");

    const missingFields = [
      [clientName, "Client Name"],
      [address, "Address"],
      [carModel, "Car Model"],
      [plateNo, "Plate Number"],
      [preparedBy, "Prepared By"],
    ]
      .filter(([value]) => !value.trim())
      .map(([, label]) => label);

    if (!services.some((service) => service.description.trim())) {
      missingFields.push("Description");
    }

    if (missingFields.length > 0) {
      setSaveError(
        `Please complete the required fields: ${missingFields.join(", ")}.`,
      );
      return;
    }

    setIsSaving(true);

    try {
      if (pendingBackupId) {
        saveEstimateLocally(estimateData, pendingBackupId);
      }

      await syncPendingEstimates();

      if (!pendingBackupId) {
        await createEstimate(estimateData);
      }

      setBackendSaved(true);
      setPendingBackupId(null);
      void navigate({ to: "/vehicles/estimates" });
    } catch (error) {
      if (isBackendValidationError(error)) {
        let backupStillExists = false;
        let backupStatusError = "";

        if (pendingBackupId) {
          try {
            backupStillExists = getSavedEstimates().some(
              (estimate) => estimate.id === pendingBackupId,
            );
          } catch (storageError) {
            backupStillExists = true;
            backupStatusError =
              storageError instanceof Error
                ? ` Local backup status could not be checked: ${storageError.message}`
                : " Local backup status could not be checked.";
          }
        }

        setPendingBackupId(backupStillExists ? pendingBackupId : null);
        setSaveError(
          `The backend rejected the estimate: ${getBackendErrorMessage(error)}${backupStatusError}`,
        );
      } else {
        try {
          const backup = saveEstimateLocally(
            estimateData,
            pendingBackupId ?? undefined,
          );
          setPendingBackupId(backup.id);
          setSaveError(
            `The estimate is saved locally and will sync when the backend is available: ${getBackendErrorMessage(error)}`,
          );
        } catch (storageError) {
          setSaveError(
            storageError instanceof Error
              ? `The backend save failed and a local backup could not be created: ${storageError.message}`
              : "The backend save failed and a local backup could not be created.",
          );
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(amount);

  const updateService = (
    id: number,
    field: keyof ServiceItem,
    value: string | number,
  ) => {
    setServices((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const addService = () => {
    if (services.length >= MAX_SERVICES) return;

    setServices((current) => [
      ...current,
      {
        id: Date.now(),
        description: "",
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const removeService = (id: number) => {
    setServices((current) => current.filter((item) => item.id !== id));
  };

  return (
    <>
      <style>
        {`
          @page {
            size: A4 portrait;
            margin: 12.7mm;
          }
          .estimate-preview-wrapper {
            overflow: hidden;
          }

          .estimate-page {
            width: 100%;
            min-width: 0;
            overflow: visible;
          }

          .estimate-paper-container {
            width: 100%;
            min-width: 0;
            max-width: 794px;
            margin-left: auto;
            margin-right: auto;
          }

          @media screen and (max-width: 767px) {
            .estimate-preview-wrapper {
              overflow: hidden;
            }

            .estimate-page {
              overflow-x: auto;
              overflow-y: hidden;
              -webkit-overflow-scrolling: touch;
            }

            .estimate-paper-container {
              width: 794px;
              min-width: 794px;
              max-width: none;
              margin-left: 0;
              margin-right: 0;
            }
          }

          @media print {
            html,
            body {
              width: 100% !important;
              height: auto !important;
              min-height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              overflow: visible !important;
            }

            body * {
              visibility: hidden !important;
            }

            .estimate-page,
            .estimate-page * {
              visibility: visible !important;
            }

            .no-print {
              display: none !important;
            }

            section {
              display: block !important;
              width: 100% !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            .estimate-page {
              position: absolute !important;
              top: 0 !important;
              left: 0 !important;
              display: block !important;
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: visible !important;
            }

            .estimate-preview-wrapper {
              display: block !important;
              width: 100% !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 0 !important;
              border: none !important;
              background: white !important;
              overflow: visible !important;
            }

            .estimate-paper-container {
              width: 100% !important;
              min-width: 0 !important;
              max-width: none !important;
            }

            .estimate-paper {
              box-sizing: border-box !important;
              display: block !important;
              width: 100% !important;
              max-width: none !important;
              min-height: 0 !important;
              height: auto !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: visible !important;
              border: none !important;
              border-radius: 0 !important;
              box-shadow: none !important;
              background: white !important;
              font-size: 9pt !important;
              line-height: 1.25 !important;
            }

            .estimate-paper > div {
              page-break-inside: avoid !important;
            }

            .estimate-paper table {
              width: 100% !important;
              page-break-inside: auto !important;
              font-size: 9pt !important;
            }

            .estimate-paper thead {
              display: table-header-group;
            }

            .estimate-paper tr {
              page-break-inside: avoid !important;
            }

            .estimate-paper h1 {
              font-size: 20pt !important;
              line-height: 1.1 !important;
            }

            .estimate-paper h2 {
              font-size: 15pt !important;
              line-height: 1.1 !important;
            }

            .estimate-paper h3 {
              font-size: 9pt !important;
            }

            .estimate-paper .print-compact {
              margin-top: 8px !important;
            }

            .estimate-paper .print-small {
              padding-top: 5px !important;
              padding-bottom: 5px !important;
            }

            .estimate-paper .print-no-break {
              page-break-inside: avoid !important;
            }

            * {
              print-color-adjust: exact !important;
              -webkit-print-color-adjust: exact !important;
            }
              
            .estimate-page {
              width: 100% !important;
              min-width: 0 !important;
              overflow: visible !important;
            }

            .estimate-paper-container {
              width: 100% !important;
              min-width: 0 !important;
              max-width: none !important;
              margin: 0 !important;
            }
          }
        `}
      </style>

      <section className="mx-auto mt-2 w-full max-w-[1600px] min-w-0">
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* LEFT SIDE - FORM */}
          <div className="no-print min-w-0 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#002766]/10">
                  <UserRound className="h-4 w-4 text-[#002766]" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Client Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Customer and vehicle details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FormField label="Client Name">
                    <input
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Enter client name"
                      className="form-input"
                    />
                  </FormField>
                </div>

                <div className="sm:col-span-2">
                  <FormField label="Address">
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter complete address"
                      className="form-input"
                    />
                  </FormField>
                </div>

                <FormField label="Contact No.">
                  <input
                    value={contactNo}
                    onChange={(e) => setContactNo(e.target.value)}
                    placeholder="09XX XXX XXXX"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Car Model">
                  <input
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="e.g. Toyota Vios 2022"
                    className="form-input"
                  />
                </FormField>

                <div className="sm:col-span-2">
                  <FormField label="Plate Number">
                    <input
                      value={plateNo}
                      onChange={(e) => setPlateNo(e.target.value)}
                      placeholder="Enter plate number"
                      className="form-input"
                    />
                  </FormField>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#002766]/10">
                    <ClipboardList className="h-4 w-4 text-[#002766]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Service Details
                    </h2>
                    <p className="text-xs text-slate-500">
                      Add services and their corresponding prices.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {services.length}/{MAX_SERVICES}
                </span>
              </div>

              <div className="space-y-4 p-5">
                {services.map((item, index) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Service #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeService(item.id)}
                        disabled={services.length === 1}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
                        title="Remove service"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <FormField label="Description">
                      <textarea
                        value={item.description}
                        onChange={(e) =>
                          updateService(item.id, "description", e.target.value)
                        }
                        onInput={(e) => {
                          const textarea = e.currentTarget;
                          textarea.style.height = "auto";
                          textarea.style.height = `${textarea.scrollHeight}px`;
                        }}
                        rows={1}
                        placeholder="Enter service description"
                        className="w-full resize-none overflow-hidden rounded-md border border-slate-300 px-3 py-2 text-sm leading-5 focus:border-[#002766] focus:outline-none"
                      />
                    </FormField>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <FormField label="Quantity">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateService(
                              item.id,
                              "quantity",
                              Math.max(0, Number(e.target.value)),
                            )
                          }
                          className="form-input"
                        />
                      </FormField>

                      <FormField label="Unit Price (₱)">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) =>
                            updateService(
                              item.id,
                              "unitPrice",
                              Math.max(0, Number(e.target.value)),
                            )
                          }
                          className="form-input"
                        />
                      </FormField>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-lg bg-white px-3 py-2.5">
                      <span className="text-xs font-medium text-slate-500">
                        Amount
                      </span>
                      <span className="text-sm font-bold text-[#002766]">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </span>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addService}
                  disabled={services.length >= MAX_SERVICES}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#002766]/30 py-3 text-sm font-semibold text-[#002766] transition hover:bg-[#002766]/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  {services.length >= MAX_SERVICES
                    ? "Maximum of 10 Services Reached"
                    : "Add Service"}
                </button>

                <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Subtotal</span>
                    <span className="text-sm font-semibold text-slate-800">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <label className="text-sm text-slate-600">
                      Discount (₱)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={discount}
                      onChange={(e) =>
                        setDiscount(
                          Math.min(
                            subtotal,
                            Math.max(0, Number(e.target.value)),
                          ),
                        )
                      }
                      className="form-input max-w-36 text-right"
                    />
                  </div>

                  <div className="border-t border-slate-200 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        Total Amount
                      </span>
                      <span className="text-xl font-bold text-[#002766]">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">
                  Additional Information
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Remarks and estimate preparation details.
                </p>
              </div>

              <div className="space-y-4 p-5">
                <FormField label="Notes / Remarks">
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter additional notes or remarks..."
                    className="form-input resize-y"
                  />
                </FormField>

                <FormField label="Prepared By">
                  <input
                    value={preparedBy}
                    onChange={(e) => setPreparedBy(e.target.value)}
                    placeholder="Enter staff name"
                    className="form-input"
                  />
                </FormField>

                {saveError && (
                  <p role="alert" className="text-sm text-red-600">
                    {saveError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={saveEstimate}
                  disabled={isSaving || backendSaved}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#002766] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#001d4d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ClipboardList className="h-4 w-4" />
                  {isSaving
                    ? "Saving..."
                    : backendSaved
                      ? "Saved to Backend"
                      : pendingBackupId
                        ? "Retry Backend Save"
                        : "Save Estimate"}
                </button>
              </div>
            </div>
          </div>

          <EstimatePreview
            data={estimateData}
          />
        </div>
      </section>

      {/* Shared Input Styles */}
      <style>
        {`
          .form-input {
            width: 100%;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: white;
            padding: 9px 11px;
            font-size: 13px;
            color: #334155;
            outline: none;
            transition: all 150ms ease;
          }

          .form-input:focus {
            border-color: #002766;
            box-shadow: 0 0 0 2px rgba(0,39,102,0.08);
          }

          .form-input::placeholder {
            color: #94a3b8;
          }
        `}
      </style>
    </>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label className="block text-xs font-semibold text-slate-600">
        {label}
      </label>
      {children}
    </div>
  );
}
