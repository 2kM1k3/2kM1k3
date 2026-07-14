"use client";

import { useState } from "react";
import type { Flashcard } from "@/lib/types";

export default function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (cards.length === 0) {
    return <p className="text-sm text-neutral-500">No flashcards generated.</p>;
  }

  const card = cards[index];

  function go(delta: number) {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-neutral-500">
        Card {index + 1} of {cards.length}
      </p>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full max-w-xl min-h-56 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 shadow-sm p-8 flex items-center justify-center text-center cursor-pointer select-none hover:shadow-md transition-shadow"
      >
        <div>
          <p className="text-xs uppercase tracking-wide text-neutral-400 mb-3">
            {flipped ? "Answer" : "Question"}
          </p>
          <p className="text-lg leading-relaxed whitespace-pre-wrap">
            {flipped ? card.back : card.front}
          </p>
        </div>
      </button>

      <p className="text-xs text-neutral-400">Click the card to flip it</p>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          className="px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-sm"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-sm"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
