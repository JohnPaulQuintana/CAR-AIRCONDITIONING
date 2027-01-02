import { useState } from "react";
import { Database, Download, FileSpreadsheet, ShieldCheck } from "lucide-react";

import { downloadBusinessBackup } from "../../api/endpoints/reports.api";

export default function BackupPage() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");
  const [downloadError, setDownloadError] = useState("");

  const handleDownload = async () => {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);
    setDownloadMessage("");
    setDownloadError("");

    try {
      const backup = await downloadBusinessBackup();
      const downloadUrl = URL.createObjectURL(backup);
      const downloadLink = document.createElement("a");
      const today = new Date();
      const dateSuffix = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      downloadLink.href = downloadUrl;
      downloadLink.download = `BACKUP-${dateSuffix}.xlsx`;
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setDownloadMessage("Your business backup download has started.");
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "The business backup could not be downloaded.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section className="mx-auto mt-2 max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#002766]/10 text-[#002766]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Business Data Backup
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Download a spreadsheet backup of your business records.
            </p>
          </div>
        </div>

        <div className="bg-slate-50/60 p-4 sm:p-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900">
                  Excel workbook
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Creates an up-to-date backup of the business data available to
                  your account. The file will be downloaded as{" "}
                  <span className="font-semibold text-slate-800">
                    business-backup.xlsx
                  </span>
                  .
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                Available to administrators only.
              </p>
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#002766] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#001d4d] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Download className="h-4 w-4" />
                {isDownloading ? "Preparing backup..." : "Download backup"}
              </button>
            </div>

            {downloadMessage && (
              <p
                role="status"
                className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
              >
                {downloadMessage}
              </p>
            )}
            {downloadError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                {downloadError}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
