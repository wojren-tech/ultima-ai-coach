"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  getAttemptsServerSnapshot,
  getAttemptsSnapshot,
  saveAttempt,
  subscribeAttempts,
  type Attempt,
} from "@/lib/progress";
import { nextStep } from "@/lib/select";
import type { Card, Feedback } from "@/lib/types";

export function CardRunner({ card }: { card: Card }) {
  const outOf = card.target.attempts;
  const [score, setScore] = useState<number>(Math.min(card.target.success, outOf));
  const [saved, setSaved] = useState<Attempt | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const all = useSyncExternalStore(subscribeAttempts, getAttemptsSnapshot, getAttemptsServerSnapshot);
  const history = all.filter((a) => a.cardCode === card.code && a.at !== saved?.at);
  const previous = history.at(-1);

  function save(fb: Feedback) {
    const a: Attempt = {
      cardCode: card.code,
      cardVersion: card.version,
      score,
      outOf,
      feedback: fb,
      at: new Date().toISOString(),
    };
    saveAttempt(a);
    setSaved(a);
    setFeedback(fb);
  }

  if (saved && feedback) {
    const step = nextStep(card, feedback);
    return (
      <section className="space-y-4 rounded-2xl border border-accent bg-surface p-5">
        <div className="text-xs uppercase tracking-wider text-accent">ACE</div>
        <p className="text-lg">
          {previous
            ? `${previous.score} → ${saved.score} ${card.target.label}. `
            : `Wynik: ${saved.score} ${card.target.label}. `}
          {step.message}
        </p>
        <Link
          href={`/k/${step.card.code}`}
          className="block rounded-xl bg-accent px-4 py-3 text-center font-semibold text-accent-ink"
        >
          {step.action === "powtorz" ? "Powtórz tę misję" : `Przejdź: ${step.card.title}`}
        </Link>
        <Link href="/postep" className="block text-center text-sm text-muted underline">
          Zobacz moje próby
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl bg-surface p-5">
      <div>
        <div className="text-xs uppercase tracking-wider text-accent">Twój cel</div>
        <p className="mt-1 text-lg font-semibold">
          {card.target.success} {card.target.label}
        </p>
        {previous && (
          <p className="text-sm text-muted">Ostatnio: {previous.score}</p>
        )}
      </div>

      <label className="block text-sm font-semibold" htmlFor="score">
        Mój wynik w ostatniej serii
      </label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Mniej"
          onClick={() => setScore((s) => Math.max(0, s - 1))}
          className="h-12 w-12 rounded-xl bg-surface-2 text-2xl"
        >
          −
        </button>
        <output id="score" className="min-w-16 text-center text-3xl font-bold">
          {score}
        </output>
        <button
          type="button"
          aria-label="Więcej"
          onClick={() => setScore((s) => Math.min(outOf, s + 1))}
          className="h-12 w-12 rounded-xl bg-surface-2 text-2xl"
        >
          +
        </button>
        <span className="text-sm text-muted">/ {outOf}</span>
      </div>

      <div className="text-sm font-semibold">Jak było?</div>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["za-latwe", "Za łatwe"],
            ["w-sam-raz", "W sam raz"],
            ["za-trudne", "Za trudne"],
          ] as const
        ).map(([fb, label]) => (
          <button
            key={fb}
            type="button"
            onClick={() => save(fb)}
            className="rounded-xl bg-surface-2 px-2 py-3 text-sm font-semibold"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted">Wynik zapisuje się tylko na tym telefonie.</p>
    </section>
  );
}
