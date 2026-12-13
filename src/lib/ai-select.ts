import { CARDS } from "./cards";
import { candidatesFor, reasonFor, selectByRules, type SelectionResult } from "./select";
import type { Card, SelectionInput } from "./types";

/**
 * Odpowiedź modelu: wyłącznie identyfikator karty z podanej listy.
 * Model nie pisze treści dla gracza – uzasadnienie powstaje z szablonu (reasonFor).
 */
export interface ModelChoice {
  card_code: string;
}

/** Wywołanie modelu wstrzykiwane z zewnątrz, żeby logikę dało się testować bez sieci. */
export type ModelCaller = (input: SelectionInput, candidates: Card[]) => Promise<ModelChoice | null>;

/**
 * Dobór z AI według dokumentu (str. 7):
 * 1. reguły odsiewają karty, 2. model wybiera jedną z pasujących,
 * 3. aplikacja akceptuje tylko opublikowany identyfikator z listy; w każdym innym przypadku – reguły.
 */
export async function selectWithModel(
  input: SelectionInput,
  callModel: ModelCaller | null,
  cards: Card[] = CARDS,
): Promise<SelectionResult> {
  const candidates = candidatesFor(input, cards);
  // 0 lub 1 kandydat: model nie ma czego wybierać.
  if (!callModel || candidates.length < 2) return selectByRules(input, cards);

  try {
    const choice = await callModel(input, candidates);
    const card = candidates.find((c) => c.code === choice?.card_code);
    if (!card) return selectByRules(input, cards);
    return { kind: "card", card, reason: reasonFor(card, input), source: "ai" };
  } catch {
    return selectByRules(input, cards);
  }
}

/** Skrót karty przekazywany do modelu – bez danych gracza, tylko pola potrzebne do wyboru. */
export function cardSummary(c: Card) {
  return {
    code: c.code,
    title: c.title,
    level: c.level,
    minutes: c.minutes,
    partner: c.partner,
    goal: c.goal,
    is_simplified_variant: Boolean(c.variantOf),
  };
}
