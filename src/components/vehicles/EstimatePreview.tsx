import { Printer } from "lucide-react";
import type { EstimatePreviewData } from "../../features/estimates/estimate.types";

type EstimatePreviewProps = {
  data: EstimatePreviewData;
};

export default function EstimatePreview({ data }: EstimatePreviewProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(amount);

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
            onClick={() => window.print()}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#002766] hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>

        <div className="estimate-page">
          <div className="estimate-paper-container">
            <div className="estimate-paper w-full rounded-sm bg-white p-4 shadow-lg sm:p-6">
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
                          AIRCONDITIONING
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 space-y-0.5 text-[10pt] leading-4 text-slate-700">
                      <p>#354 Quezon St. San Jose, Balanga City, Bataan 2100</p>
                      <p>Contact: 0929-470-0685 / 0977-754-9158</p>
                      <p>TIN: 944-407-169-000</p>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Automotive AirConditioning Services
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
                      {data.estimateDate}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 print-compact print-no-break">
                <h3 className="mb-2 border-b border-slate-200 pb-1 text-sm font-bold uppercase tracking-wider text-[#002766]">
                  Client and Vehicle Information
                </h3>
                <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm">
                  <PreviewField label="Client Name" value={data.clientName} />
                  <PreviewField label="Contact No." value={data.contactNo} />
                  <PreviewField label="Address" value={data.address} />
                  <PreviewField label="Car Model" value={data.carModel} />
                  <PreviewField label="Plate Number" value={data.plateNo} />
                </div>
              </div>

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
                    {data.services.map((item) => (
                      <tr key={item.id} className="border-b border-slate-200">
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

              <div className="mt-3 flex justify-end print-compact print-no-break">
                <div className="w-full max-w-[260px] space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(data.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Discount</span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(data.discount)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t-2 border-[#002766] pt-2">
                    <span className="font-bold text-[#002766]">
                      TOTAL AMOUNT
                    </span>
                    <span className="text-base font-extrabold text-[#002766]">
                      {formatCurrency(data.total)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 print-compact print-no-break">
                <h3 className="mb-1 text-sm font-bold uppercase tracking-wider text-[#002766]">
                  Notes / Remarks
                </h3>
                <div className="min-h-[32px] whitespace-pre-wrap break-words border border-slate-200 p-2 text-[9pt] leading-4 text-slate-700">
                  {data.notes || "—"}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-10 print-compact print-no-break">
                <div className="text-center">
                  <div className="mb-1 h-7 border-b border-slate-400" />
                  <p className="text-[10pt] font-bold text-slate-800">
                    {data.preparedBy || "________________________"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Prepared By</p>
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

              <div className="mt-4 border-t border-slate-200 pt-2 print-compact print-no-break">
                <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-[#002766]">
                  Terms & Conditions
                </h3>
                <ul className="list-disc space-y-0 pl-5 text-[9pt] leading-4 text-slate-600">
                  <li>
                    This estimate is valid for thirty (30) days from the date
                    of issuance.
                  </li>
                  <li>Prices are subject to change without prior notice.</li>
                </ul>
              </div>

              <div className="mt-3 border-t border-slate-200 pt-2 text-center print-compact print-no-break">
                <p className="text-xs font-semibold text-[#002766]">
                  ALLEN CAR AIRCONDITIONING
                </p>
                <p className="mt-0.5 text-[9pt] text-slate-500">
                  Thank you for choosing our services.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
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
