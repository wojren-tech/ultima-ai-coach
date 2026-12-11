"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getCard } from "@/lib/cards";
import {
  clearAttempts,
  getAttemptsServerSnapshot,
  getAttemptsSnapshot,
  subscribeAttempts,
  type Attempt,
} from "@/lib/progress";

export default function PostepPage() {
  const attempts = useSyncExternalStore(subscribeAttempts, getAttemptsSnapshot, getAttemptsServerSnapshot);

  const byCard = new Map<string, Attempt[]>();
  for (const a of attempts) byCard.set(a.cardCode, [...(byCard.get(a.cardCode) ?? []), a]);

  return (
    <div className="space-y-6 pt-2">
      <h1 className="text-2xl font-bold">Moje próby</h1>
      {attempts.length === 0 && (
        <p className="text-muted">
          Nie masz jeszcze zapisanych prób. <Link href="/dobor" className="underline">Dobierz ćwiczenie</Link>.
        </p>
      )}
      {[...byCard.entries()].map(([code, list]) => {
        const card = getCard(code);
        return (
          <Link key={code} href={`/k/${code}`} className="block rounded-2xl bg-surface p-5">
            <div className="font-semibold">{card?.title ?? code}</div>
            <div className="mt-1 text-lg">
              {list.map((a) => a.score).join(" → ")}
              <span className="text-sm text-muted"> {card?.target.label}</span>
            </div>
          </Link>
        );
      })}
      {attempts.length > 0 && (
        <button
          type="button"
          onClick={() => {
            clearAttempts();
          }}
          className="w-full rounded-xl bg-surface-2 px-4 py-3 text-sm"
        >
          Usuń wszystkie zapisy z tego telefonu
        </button>
      )}
      <p className="text-xs text-muted">Wyniki są przechowywane tylko na tym urządzeniu. Nikt inny ich nie widzi.</p>
    </div>
  );
}
