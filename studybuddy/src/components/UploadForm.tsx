"use client";

import { useRef, useState } from "react";
import type { ExtractResult } from "@/lib/types";

type Mode = "file" | "paste" | "youtube";

export default function UploadForm({
  onExtracted,
  busy,
  setBusy,
  error,
  setError,
}: {
  onExtracted: (result: ExtractResult) => void;
  busy: boolean;
  setBusy: (b: boolean) => void;
  error: string | null;
  setError: (e: string | null) => void;
}) {
  const [mode, setMode] = useState<Mode>("file");
  const [pastedText, setPastedText] = useState("");
  const [pastedTitle, setPastedTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function extract(body: FormData | object, isForm: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        ...(isForm
          ? { body: body as FormData }
          : {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction failed.");
      onExtracted(data as ExtractResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function handleFileSubmit(e: React.FormEvent) {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    const form = new FormData();
    form.append("file", file);
    extract(form, true);
  }

  function handlePasteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pastedText.trim()) {
      setError("Paste some notes first.");
      return;
    }
    extract({ mode: "paste", text: pastedText, title: pastedTitle }, false);
  }

  function handleYoutubeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!youtubeUrl.trim()) {
      setError("Paste a YouTube link first.");
      return;
    }
    extract({ mode: "youtube", url: youtubeUrl }, false);
  }

  const tabs: { key: Mode; label: string }[] = [
    { key: "file", label: "Upload a file" },
    { key: "paste", label: "Paste notes" },
    { key: "youtube", label: "YouTube link" },
  ];

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-4">
      <div className="flex gap-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            disabled={busy}
            onClick={() => {
              setMode(t.key);
              setError(null);
            }}
            className={`flex-1 text-sm font-medium py-2 rounded-md transition-colors ${
              mode === t.key
                ? "bg-white dark:bg-neutral-950 shadow text-neutral-900 dark:text-neutral-100"
                : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === "file" && (
        <form onSubmit={handleFileSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-neutral-300 dark:border-neutral-700 p-8 text-center cursor-pointer hover:border-indigo-400 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            />
            <span className="text-sm text-neutral-500">
              {fileName ?? "Click to choose a PDF, Word doc, or text file"}
            </span>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? "Reading file…" : "Continue"}
          </button>
        </form>
      )}

      {mode === "paste" && (
        <form onSubmit={handlePasteSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Title (optional)"
            value={pastedTitle}
            onChange={(e) => setPastedTitle(e.target.value)}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Paste your notes here…"
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            rows={10}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm resize-y"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? "Processing…" : "Continue"}
          </button>
        </form>
      )}

      {mode === "youtube" && (
        <form onSubmit={handleYoutubeSubmit} className="flex flex-col gap-3">
          <input
            type="url"
            placeholder="https://www.youtube.com/watch?v=…"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm"
          />
          <p className="text-xs text-neutral-500">
            We&apos;ll pull the video&apos;s transcript automatically (captions must be available).
          </p>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? "Fetching transcript…" : "Continue"}
          </button>
        </form>
      )}

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 rounded-md px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
