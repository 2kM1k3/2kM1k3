"use client";

import { useState } from "react";
import type { StudyPack } from "@/lib/types";
import FlashcardDeck from "./FlashcardDeck";
import MarkdownNotes from "./MarkdownNotes";

type Tab = "notes" | "flashcards" | "oral";

export default function ResultsView({
  pack,
  onReset,
}: {
  pack: StudyPack;
  onReset: () => void;
}) {
  const [tab, setTab] = useState<Tab>("notes");

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            {pack.subject || "Study Kit"}
            {pack.chapter ? ` — ${pack.chapter}` : ""}
          </h1>
          <p className="text-sm text-neutral-500">Source: {pack.sourceTitle}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="shrink-0 px-3 py-1.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          Start over
        </button>
      </div>

      <div className="rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-4">
        <p className="text-xs uppercase tracking-wide text-indigo-500 dark:text-indigo-300 font-medium mb-1">
          Recommended study method
        </p>
        <p className="text-lg font-semibold text-indigo-900 dark:text-indigo-100">
          {pack.recommendedMethod.name}
        </p>
        <p className="text-sm text-indigo-800/80 dark:text-indigo-200/80 mt-1">
          {pack.recommendedMethod.reasoning}
        </p>
        <ol className="mt-3 list-decimal pl-5 space-y-0.5 text-sm text-indigo-900 dark:text-indigo-100">
          {pack.recommendedMethod.howTo.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      <div>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{pack.summary}</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {pack.keyTopics.map((topic) => (
            <span
              key={topic}
              className="text-xs px-2 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-1 border-b border-neutral-200 dark:border-neutral-800">
        {(
          [
            ["notes", "Study Notes"],
            ["flashcards", `Flashcards (${pack.flashcards.length})`],
            ["oral", `Oral Questions (${pack.oralQuestions.length})`],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === key
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="pb-12">
        {tab === "notes" && (
          <div className="prose-sm max-w-none">
            <MarkdownNotes text={pack.notes} />
          </div>
        )}

        {tab === "flashcards" && <FlashcardDeck cards={pack.flashcards} />}

        {tab === "oral" && (
          <div className="flex flex-col gap-4">
            {pack.oralQuestions.map((q, i) => (
              <div
                key={i}
                className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4"
              >
                <p className="font-medium mb-2">
                  {i + 1}. {q.question}
                </p>
                <ul className="list-disc pl-6 text-sm text-neutral-600 dark:text-neutral-400 space-y-0.5">
                  {q.idealAnswerPoints.map((point, j) => (
                    <li key={j}>{point}</li>
                  ))}
                </ul>
                {q.followUp && (
                  <p className="text-sm text-neutral-500 mt-2 italic">
                    Follow-up: {q.followUp}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
