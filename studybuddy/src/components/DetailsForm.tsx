"use client";

import { useState } from "react";
import type { ExtractResult, StudyPack } from "@/lib/types";

export default function DetailsForm({
  extracted,
  onGenerated,
  onBack,
}: {
  extracted: ExtractResult;
  onGenerated: (pack: StudyPack) => void;
  onBack: () => void;
}) {
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: extracted.text,
          subject,
          chapter,
          sourceTitle: extracted.sourceTitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed.");
      onGenerated(data as StudyPack);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-4">
      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        className="self-start text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
      >
        ← Back
      </button>

      <div className="rounded-md bg-neutral-100 dark:bg-neutral-800 px-3 py-2 text-sm">
        <span className="text-neutral-500">Loaded: </span>
        <span className="font-medium">{extracted.sourceTitle}</span>
        {extracted.warning && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            {extracted.warning}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="text-sm font-medium mb-1 block">Subject (optional)</label>
          <input
            type="text"
            placeholder="e.g. Biology, US History, Organic Chemistry"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Chapter / topic (optional)</label>
          <input
            type="text"
            placeholder="e.g. Chapter 7: Cellular Respiration"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? "Building your study kit…" : "Generate study kit"}
        </button>
        {busy && (
          <p className="text-xs text-neutral-500 text-center">
            Picking the best study method and writing notes, flashcards, and oral questions — this can take up to a minute.
          </p>
        )}
      </form>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 rounded-md px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
