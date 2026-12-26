"use client";

import { useRef, useState } from "react";
import { Download, FileJson, FileSpreadsheet, Upload, X } from "lucide-react";
import {
  buildExportFilename,
  exportToCsv,
  exportToJson,
  parseBackupFile,
  triggerFileDownload,
} from "@/lib/import-export";
import type { MediaItem, NewMediaInput } from "@/types/media";

interface ImportExportModalProps {
  open: boolean;
  onClose: () => void;
  items: MediaItem[];
  onImportItems: (
    parsed: NewMediaInput[]
  ) => Promise<{ addedCount: number; skippedDuplicates: number }>;
}

export function ImportExportModal({
  open,
  onClose,
  items,
  onImportItems,
}: ImportExportModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleExportJson = () => {
    const content = exportToJson(items);
    triggerFileDownload(
      content,
      buildExportFilename("json"),
      "application/json"
    );
    setSummary(`Exported ${items.length} titles as JSON backup.`);
    setError(null);
  };

  const handleExportCsv = () => {
    const content = exportToCsv(items);
    triggerFileDownload(content, buildExportFilename("csv"), "text/csv;charset=utf-8");
    setSummary(`Exported ${items.length} titles as CSV spreadsheet.`);
    setError(null);
  };

  const handleFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSummary(null);
    setImporting(true);

    try {
      const text = await file.text();
      const parsed = parseBackupFile(text, file.name);
      if (parsed.length === 0) {
        setError("No valid movie or series entries were found in that file.");
        return;
      }
      const result = await onImportItems(parsed);
      setSummary(
        `Imported ${result.addedCount} new ${
          result.addedCount === 1 ? "title" : "titles"
        }${
          result.skippedDuplicates > 0
            ? ` (${result.skippedDuplicates} duplicates skipped automatically)`
            : ""
        }.`
      );
    } catch {
      setError("Failed to read backup file. Please choose a valid JSON or CSV file.");
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-scale-in w-full max-w-lg rounded-2xl border border-white/12 bg-[#11111a] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Import and Export Collection"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Import & Export</h2>
            <p className="text-xs text-zinc-400">
              Back up your {items.length} titles or restore from JSON / CSV.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Export */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
              <Download className="h-3.5 w-3.5 text-blue-400" /> Export Backup
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#171724] p-3 text-left transition hover:border-violet-500/40 hover:bg-violet-500/10"
              >
                <FileJson className="h-6 w-6 shrink-0 text-violet-400" />
                <div>
                  <div className="text-xs font-semibold text-white">Export JSON</div>
                  <div className="text-[11px] text-zinc-500">
                    Full backup with seasons & notes
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#171724] p-3 text-left transition hover:border-blue-500/40 hover:bg-blue-500/10"
              >
                <FileSpreadsheet className="h-6 w-6 shrink-0 text-blue-400" />
                <div>
                  <div className="text-xs font-semibold text-white">Export CSV</div>
                  <div className="text-[11px] text-zinc-500">
                    Open in Excel or Google Sheets
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Import */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
              <Upload className="h-3.5 w-3.5 text-emerald-400" /> Import Backup
            </div>
            <p className="mb-3 text-xs text-zinc-500">
              Existing titles matched by TMDB ID are automatically skipped to prevent duplicates.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              onChange={handleFileSelected}
              className="hidden"
            />
            <button
              type="button"
              disabled={importing}
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.02] py-4 text-sm font-semibold text-zinc-200 transition hover:border-violet-500/50 hover:bg-violet-500/10 disabled:opacity-50"
            >
              <Upload className="h-4 w-4 text-violet-400" />
              {importing ? "Importing backup..." : "Choose JSON or CSV Backup File"}
            </button>
          </div>

          {summary && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
              {summary}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
