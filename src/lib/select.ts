import { CARDS } from "./cards";
import type { Card, Feedback, SelectionInput } from "./types";

export type SelectionResult =
  | { kind: "card"; card: Card; reason: string; source?: "rules" | "ai" }
  | { kind: "none"; hint: string };

/** Czy karta jest wykonalna w podanych warunkach (twarde reguły, bez AI). */
export function fits(card: Card, input: SelectionInput): boolean {
  if (card.status !== "opublikowana") return false;
  if (card.topic !== input.topic) return false;
  if (!card.audiences.includes(input.audience)) return false;
  if (card.minutes > input.minutes) return false;
  if (card.needsCourt && !input.hasCourt) return false;
  if (card.needsNet && !input.hasNet) return false;
  if (card.partner === "wymagany" && !input.hasPartner) return false;
  return true;
}

/** Karty dopuszczone regułami, w kolejności preferencji. Tylko z tej listy może wybierać AI. */
export function candidatesFor(input: SelectionInput, cards: Card[] = CARDS): Card[] {
  // Uproszczone warianty (variantOf) proponujemy dopiero, gdy karta główna nie pasuje.
  return cards
    .filter((c) => fits(c, input))
    .filter((c) => c.level <= input.level)
    .sort(
      (a, b) =>
        b.level - a.level ||
        Number(Boolean(a.variantOf)) - Number(Boolean(b.variantOf)) ||
        b.minutes - a.minutes,
    );
}

/**
 * Dobór regułami: najpierw karty na poziomie gracza, potem najbliższe niższe.
 * Ten sam mechanizm jest zapasem, gdy model AI zawiedzie.
 */
export function selectByRules(input: SelectionInput, cards: Card[] = CARDS): SelectionResult {
  const card = candidatesFor(input, cards)[0];
  if (card) {
    return { kind: "card", card, reason: reasonFor(card, input), source: "rules" };
  }
  return { kind: "none", hint: hintFor(input, cards) };
}

export function reasonFor(card: Card, input: SelectionInput): string {
  const parts = [`Pasuje do ${input.minutes} minut`];
  if (card.partner === "brak" || (card.partner === "opcjonalnie" && !input.hasPartner)) parts.push("możesz ćwiczyć sam");
  if (card.partner === "wymagany") parts.push("ćwiczysz z partnerem");
  if (!card.needsCourt) parts.push("nie potrzebujesz kortu");
  return parts.join(", ") + ".";
}

/** Gdy nic nie pasuje: podpowiedz jeden warunek do zmiany. */
function hintFor(input: SelectionInput, cards: Card[]): string {
  const tries: Array<[Partial<SelectionInput>, string]> = [
    [{ minutes: 20 }, "Wybierz więcej czasu, np. 20 minut."],
    [{ hasCourt: true, hasNet: true }, "To zadanie wymaga kortu z siatką."],
    [{ hasPartner: true }, "Do tego tematu potrzebny jest partner."],
  ];
  for (const [change, hint] of tries) {
    const alt = { ...input, ...change };
    if (cards.some((c) => fits(c, alt) && c.level <= alt.level)) return hint;
  }
  return "Wybierz inny temat albo zapytaj trenera o zadanie.";
}

/** Następny krok po ocenie trudności – zgodnie z modelem ACE (str. 3 dokumentu). */
export function nextStep(
  card: Card,
  feedback: Feedback,
  cards: Card[] = CARDS,
): { action: "powtorz" | "latwiej" | "trudniej"; card: Card; message: string } {
  const find = (code?: string) =>
    code ? cards.find((c) => c.code === code && c.status === "opublikowana") : undefined;

  if (feedback === "za-trudne") {
    const easier = find(card.easier);
    if (easier) return { action: "latwiej", card: easier, message: `Spróbuj łatwiejszej wersji: „${easier.title}”.` };
    return { action: "powtorz", card, message: "Powtórz serię spokojniej. Jeśli to wciąż trudne, poproś trenera o łatwiejszy wariant." };
  }
  if (feedback === "za-latwe") {
    const harder = find(card.harder) ?? find(card.transfer);
    if (harder) return { action: "trudniej", card: harder, message: `Gotowy na więcej: „${harder.title}”.` };
    return { action: "powtorz", card, message: "Utrudnij sobie cel albo poproś trenera o trudniejszy wariant." };
  }
  return { action: "powtorz", card, message: "Na następnym treningu powtórz tę samą serię i porównaj wynik." };
}
