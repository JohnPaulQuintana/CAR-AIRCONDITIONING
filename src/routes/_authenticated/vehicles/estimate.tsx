import React, { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Trash2, Printer, UserRound, Plus } from "lucide-react";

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
  const BUSINESS_ADDRESS =
    "#354 Quezon St. San Jose, Balanga City, Bataan 2100";
  const BUSINESS_CONTACT = "0929-470-0685 / 0977-754-9158";
  const BUSINESS_TIN = "944-407-169-000";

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

  const handlePrint = () => window.print();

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
              </div>
            </div>
          </div>

          {/* RIGHT SIDE - A4 PREVIEW */}
          <div className="estimate-preview-wrapper min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 sm:p-5">
            <div className="no-print mb-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-800">
                  Document Preview
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  A4 Portrait · Live Preview · Maximum 10 Services
                </p>
              </div>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#002766] hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
            </div>

            {/* Mobile horizontal scroll area */}
            <div className="estimate-page">
              <div className="estimate-paper-container">
                <div className="estimate-paper w-full rounded-sm bg-white p-4 shadow-lg sm:p-6">
                  {/* Document Header */}
                  <div className="border-b-2 border-[#002766] pb-2 print-no-break">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3">
                          <img
                            src="/logo-white.png"
                            alt="Allen Car Logo"
                            className="h-14 w-14 shrink-0 object-contain"
                          />

                          <div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-[#002766]">
                              ALLEN CAR
                            </h1>
                            <p className="text-sm font-semibold tracking-widest text-slate-600">
                              AIR CONDITIONING
                            </p>
                          </div>
                        </div>

                        <div className="mt-2 space-y-0.5 text-[10pt] leading-4 text-slate-700">
                          <p>{BUSINESS_ADDRESS}</p>
                          <p>Contact: {BUSINESS_CONTACT}</p>
                          <p>TIN: {BUSINESS_TIN}</p>
                        </div>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          Automotive Air Conditioning Services
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <h2 className="text-2xl font-extrabold tracking-wide text-slate-900">
                          JOB ESTIMATE
                        </h2>
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          DATE
                        </p>
                        <p className="text-sm font-semibold text-slate-800">
                          {estimateDate}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Client Details */}
                  <div className="mt-3 print-compact print-no-break">
                    <h3 className="mb-2 border-b border-slate-200 pb-1 text-sm font-bold uppercase tracking-wider text-[#002766]">
                      Client & Vehicle Information
                    </h3>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm">
                      <PreviewField label="Client Name" value={clientName} />
                      <PreviewField label="Contact No." value={contactNo} />
                      <PreviewField label="Address" value={address} />
                      <PreviewField label="Car Model" value={carModel} />
                      <PreviewField label="Plate Number" value={plateNo} />
                    </div>
                  </div>

                  {/* Service Table */}
                  <div className="mt-3 print-compact">
                    <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-[#002766]">
                      Service Details
                    </h3>

                    <table className="w-full table-fixed border-collapse text-[10pt]">
                      <thead>
                        <tr className="bg-[#002766] text-white">
                          <th className="w-[39%] px-3 py-2 text-left font-semibold">
                            Description
                          </th>
                          <th className="w-[12%] px-2 py-2 text-center font-semibold">
                            Qty
                          </th>
                          <th className="w-[23%] px-3 py-2 text-right font-semibold">
                            Unit Price
                          </th>
                          <th className="w-[26%] px-3 py-2 text-right font-semibold">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {services.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-slate-200"
                          >
                            <td className="whitespace-normal break-words px-3 py-1.5 align-top text-[10pt] leading-4 text-slate-800">
                              {item.description || "—"}
                            </td>
                            <td className="px-2 py-1.5 text-center align-top text-slate-700">
                              {item.quantity}
                            </td>
                            <td className="px-3 py-1.5 text-right align-top text-slate-700">
                              {formatCurrency(item.unitPrice)}
                            </td>
                            <td className="px-3 py-1.5 text-right align-top font-semibold text-slate-800">
                              {formatCurrency(item.quantity * item.unitPrice)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary */}
                  <div className="mt-3 flex justify-end print-compact print-no-break">
                    <div className="w-full max-w-[260px] space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Subtotal</span>
                        <span className="font-semibold text-slate-800">
                          {formatCurrency(subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Discount</span>
                        <span className="font-semibold text-slate-800">
                          {formatCurrency(discount)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t-2 border-[#002766] pt-2">
                        <span className="font-bold text-[#002766]">
                          TOTAL AMOUNT
                        </span>
                        <span className="text-base font-extrabold text-[#002766]">
                          {formatCurrency(total)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-3 print-compact print-no-break">
                    <h3 className="mb-1 text-sm font-bold uppercase tracking-wider text-[#002766]">
                      Notes / Remarks
                    </h3>
                    <div className="min-h-[32px] whitespace-pre-wrap break-words border border-slate-200 p-2 text-[9pt] leading-4 text-slate-700">
                      {notes || "—"}
                    </div>
                  </div>

                  {/* Signatures */}
                  <div className="mt-5 grid grid-cols-2 gap-10 print-compact print-no-break">
                    <div className="text-center">
                      <div className="mb-1 h-7 border-b border-slate-400" />
                      <p className="text-[10pt] font-bold text-slate-800">
                        {preparedBy || "________________________"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Prepared By
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="mb-1 h-7 border-b border-slate-400" />
                      <p className="text-[10pt] font-bold text-slate-800">
                        CLIENT SIGNATURE
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Conforme / Approved By
                      </p>
                    </div>
                  </div>

                  {/* Terms */}
                  <div className="mt-4 border-t border-slate-200 pt-2 print-compact print-no-break">
                    <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-[#002766]">
                      Terms & Conditions
                    </h3>
                    <ul className="list-disc space-y-0 pl-5 text-[9pt] leading-4 text-slate-600">
                      <li>
                        This estimate is valid for thirty (30) days from the
                        date of issuance.
                      </li>
                      <li>
                        Prices are subject to change without prior notice.
                      </li>
                    </ul>
                  </div>

                  {/* Footer */}
                  <div className="mt-3 border-t border-slate-200 pt-2 text-center print-compact print-no-break">
                    <p className="text-xs font-semibold text-[#002766]">
                      ALLEN CAR AIR CONDITIONING
                    </p>
                    <p className="mt-0.5 text-[9pt] text-slate-500">
                      Thank you for choosing our services.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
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

function PreviewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-0.5 text-[9pt] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="break-words text-[10pt] font-semibold leading-4 text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}
