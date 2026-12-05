"use client";
import { IconDownload } from "@tabler/icons-react";
import { downloadPdf } from "@/utils/exportPdf";
export default function PdfDownloadButton({ title, columns, rows, filename, label = "Download PDF" }) {
  return <button type="button" onClick={() => downloadPdf(title, columns, rows, filename)} disabled={!rows?.length} className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"><IconDownload size={17} />{label}</button>;
}
