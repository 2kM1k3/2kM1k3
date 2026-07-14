"use client";

import { useEffect, useState } from "react";
import type { ExtractResult, SavedStudyPack, StudyPack } from "@/lib/types";
import UploadForm from "@/components/UploadForm";
import DetailsForm from "@/components/DetailsForm";
import ResultsView from "@/components/ResultsView";

type Step = "upload" | "details" | "results";

const STORAGE_KEY = "studybuddy.savedPacks";

function loadSaved(): SavedStudyPack[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedStudyPack[]) : [];
  } catch {
    return [];
  }
}

function saveToHistory(pack: StudyPack): SavedStudyPack[] {
  const saved = loadSaved();
  const entry: SavedStudyPack = {
    ...pack,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...saved].slice(0, 20);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [extracted, setExtracted] = useState<ExtractResult | null>(null);
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedStudyPack[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from localStorage, a client-only external store
    setHistory(loadSaved());
  }, []);

  function handleExtracted(result: ExtractResult) {
    setExtracted(result);
    setStep("details");
  }

  function handleGenerated(newPack: StudyPack) {
    setPack(newPack);
    setHistory(saveToHistory(newPack));
    setStep("results");
  }

  function reset() {
    setStep("upload");
    setExtracted(null);
    setPack(null);
    setError(null);
  }

  return (
    <div className="flex flex-col flex-1 bg-zinc-50 dark:bg-black">
      <header className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={reset}
            className="font-semibold text-lg tracking-tight"
          >
            📚 StudyBuddy
          </button>
          {step === "upload" && (
            <p className="text-sm text-neutral-500 hidden sm:block">
              Files, notes, or a YouTube link → notes, flashcards &amp; oral questions
            </p>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10 flex flex-col gap-10">
        {step === "upload" && (
          <>
            <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
              <h1 className="text-3xl font-semibold tracking-tight">
                Turn anything into a study kit
              </h1>
              <p className="text-neutral-500">
                Upload a file, paste your notes, or drop in a YouTube link. We&apos;ll pick
                the best way to study it and generate notes, flashcards, and oral exam
                questions.
              </p>
            </div>
            <UploadForm
              onExtracted={handleExtracted}
              busy={busy}
              setBusy={setBusy}
              error={error}
              setError={setError}
            />

            {history.length > 0 && (
              <div className="max-w-xl w-full mx-auto">
                <h2 className="text-sm font-medium text-neutral-500 mb-3">
                  Recent study kits
                </h2>
                <div className="flex flex-col gap-2">
                  {history.slice(0, 5).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        setPack(h);
                        setStep("results");
                      }}
                      className="text-left rounded-md border border-neutral-200 dark:border-neutral-800 px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-sm"
                    >
                      <span className="font-medium">
                        {h.subject || h.sourceTitle}
                        {h.chapter ? ` — ${h.chapter}` : ""}
                      </span>
                      <span className="text-neutral-400 ml-2">
                        {new Date(h.createdAt).toLocaleDateString()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {step === "details" && extracted && (
          <DetailsForm
            extracted={extracted}
            onGenerated={handleGenerated}
            onBack={() => setStep("upload")}
          />
        )}

        {step === "results" && pack && <ResultsView pack={pack} onReset={reset} />}
      </main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800 py-4">
        <p className="text-center text-xs text-neutral-400">
          Study kits are saved locally in your browser only.
        </p>
      </footer>
    </div>
  );
}
