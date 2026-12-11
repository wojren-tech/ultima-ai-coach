"use client";

import type { Feedback } from "./types";

/** Zapis postępu wyłącznie na urządzeniu (localStorage). Bez kont i bez wysyłki na serwer. */
export interface Attempt {
  cardCode: string;
  cardVersion: number;
  score: number;
  outOf: number;
  feedback?: Feedback;
  at: string; // ISO
}

const KEY = "ultima.attempts.v1";

export function loadAttempts(): Attempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Attempt[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttempt(a: Attempt): void {
  const all = loadAttempts();
  all.push(a);
  window.localStorage.setItem(KEY, JSON.stringify(all));
  notifyAttempts();
}

export function clearAttempts(): void {
  window.localStorage.removeItem(KEY);
  notifyAttempts();
}

export function attemptsFor(code: string): Attempt[] {
  return loadAttempts().filter((a) => a.cardCode === code);
}

// --- Subskrypcja dla useSyncExternalStore (bez setState w efektach) ---
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheVal: Attempt[] = [];
const EMPTY: Attempt[] = [];

export function subscribeAttempts(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function getAttemptsSnapshot(): Attempt[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheVal = loadAttempts();
  }
  return cacheVal;
}

export function getAttemptsServerSnapshot(): Attempt[] {
  return EMPTY;
}

export function notifyAttempts(): void {
  listeners.forEach((l) => l());
}
