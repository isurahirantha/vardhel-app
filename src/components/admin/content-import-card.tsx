"use client";

import { useRef, useState } from "react";
import { Upload, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface ImportSummary {
  uiStrings: number;
  siteSettings: number;
  homeSections: number;
  serviceCategories: number;
  services: number;
  productCategories: number;
  products: number;
  projects: number;
  faqs: number;
  pagesContent: number;
}

export function ContentImportCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSummary(null);
    setLoading(true);

    try {
      const text = await file.text();
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: text,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Import failed.");
      } else {
        setSummary(data.summary);
      }
    } catch {
      setError("Network or file read error while importing backup.");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1326] p-6 space-y-4">
      <div className="flex items-center gap-2.5">
        <Upload className="h-5 w-5 text-emerald-400" />
        <h2 className="text-lg font-bold text-white">
          One-Click Import Content JSON
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-slate-300">
        Upload a JSON backup exported from another environment (e.g. local → production). Safely syncs UI strings, settings, home sections, services, products, projects, and CMS pages — <strong>admin logins, sessions, and customer enquiries are never modified</strong>.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Importing Content...</span>
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" />
            <span>Select &amp; Import Content JSON</span>
          </>
        )}
      </button>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {summary && (
        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
          <div className="flex items-center gap-2 font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Content synced &amp; public cache refreshed!</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-300">
            <span>UI Strings: <strong>{summary.uiStrings}</strong></span>
            <span>Site Settings: <strong>{summary.siteSettings}</strong></span>
            <span>Home Sections: <strong>{summary.homeSections}</strong></span>
            <span>Services: <strong>{summary.services}</strong></span>
            <span>Products: <strong>{summary.products}</strong></span>
            <span>Projects: <strong>{summary.projects}</strong></span>
            <span>FAQs: <strong>{summary.faqs}</strong></span>
            <span>CMS Pages: <strong>{summary.pagesContent}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}

