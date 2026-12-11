export type Topic = "nogi" | "lotka" | "serwis";
export type Audience = "10-12" | "13-17" | "dorosli";
export type Level = 1 | 2 | 3;
export type Minutes = 10 | 15 | 20;
export type PartnerNeed = "brak" | "opcjonalnie" | "wymagany";
export type CardStatus = "szkic" | "weryfikacja" | "opublikowana" | "wycofana";

export interface CardStep {
  minutes: number;
  title: string;
  text: string;
}

/** Karta ćwiczenia – pola zgodne z dokumentem „Projekt dla Wojtka”, str. 6. */
export interface Card {
  code: string;
  version: number;
  title: string;
  topic: Topic;
  level: Level;
  audiences: Audience[];
  minutes: number;
  needsCourt: boolean;
  needsNet: boolean;
  partner: PartnerNeed;
  equipment: string[];
  goal: string;
  /** Jedno zdanie od trenera; wersja dla 10–12 lat opcjonalnie prostsza. */
  cue: string;
  cueKids?: string;
  steps: CardStep[];
  target: { label: string; attempts: number; success: number };
  safety: string;
  warmupRequired: boolean;
  /** Uproszczony wariant innej karty – dobierany dopiero po „Za trudne” albo gdy główna nie pasuje. */
  variantOf?: string;
  easier?: string;
  harder?: string;
  transfer?: string;
  video?: { src?: string; durationSec: number; caption: string };
  status: CardStatus;
  author: string;
  reviewer?: string;
  approvedAt?: string;
}

export interface SelectionInput {
  topic: Topic;
  level: Level;
  minutes: Minutes;
  hasCourt: boolean;
  hasNet: boolean;
  hasPartner: boolean;
  audience: Audience;
}

export type Feedback = "za-latwe" | "w-sam-raz" | "za-trudne";
