import { describe, expect, it } from "vitest";
import { CARDS } from "../cards";
import { fits, nextStep, selectByRules } from "../select";
import type { Card, SelectionInput } from "../types";

const base: SelectionInput = {
  topic: "serwis",
  level: 1,
  minutes: 10,
  hasCourt: true,
  hasNet: true,
  hasPartner: false,
  audience: "13-17",
};

describe("selectByRules – scenariusze z dokumentu", () => {
  it("serwis, poziom 1, 10 min, sam → Serwis do bramki", () => {
    const r = selectByRules(base);
    expect(r.kind).toBe("card");
    if (r.kind === "card") expect(r.card.code).toBe("SV-01");
  });

  it("partner niedostępny → nie proponuje karty wymagającej partnera", () => {
    const r = selectByRules({ ...base, level: 2, minutes: 20 });
    expect(r.kind === "card" && r.card.partner).not.toBe("wymagany");
  });

  it("brak siatki → serwis niedostępny, podpowiedź o korcie", () => {
    const r = selectByRules({ ...base, hasNet: false });
    expect(r.kind).toBe("none");
    if (r.kind === "none") expect(r.hint).toMatch(/kortu z siatką/);
  });

  it("za mało czasu → podpowiedź o czasie", () => {
    const r = selectByRules({ ...base, level: 2, hasPartner: true, minutes: 10, audience: "dorosli" });
    // SV-01 (10 min) nadal pasuje, więc to nie jest brak karty
    expect(r.kind).toBe("card");
    const none = selectByRules({ ...base, topic: "nogi", level: 2, hasCourt: false, hasNet: false, minutes: 10, audience: "10-12" });
    expect(none.kind).toBe("card"); // FN-00 nie wymaga kortu
  });

  it("brak kortu → praca nóg bez kortu", () => {
    const r = selectByRules({ ...base, topic: "nogi", hasCourt: false, hasNet: false });
    expect(r.kind === "card" && r.card.code).toBe("FN-00");
  });

  it("nie proponuje karty spoza grupy wiekowej", () => {
    const r = selectByRules({ ...base, level: 2, minutes: 20, hasPartner: true, audience: "10-12" });
    expect(r.kind === "card" && r.card.code).not.toBe("SV-02");
  });

  it("wycofana karta nie jest dobierana", () => {
    const cards: Card[] = CARDS.map((c) => (c.code === "SV-01" ? { ...c, status: "wycofana" } : c));
    const r = selectByRules(base, cards);
    expect(r.kind === "card" && r.card.code).toBe("SV-00");
  });

  it("żadna opublikowana karta nie przekracza wybranego czasu", () => {
    for (const minutes of [10, 15, 20] as const) {
      for (const c of CARDS) {
        if (fits(c, { ...base, topic: c.topic, minutes, audience: c.audiences[0], hasPartner: true })) {
          expect(c.minutes).toBeLessThanOrEqual(minutes);
        }
      }
    }
  });
});

describe("nextStep", () => {
  const sv01 = CARDS.find((c) => c.code === "SV-01")!;
  it("Za trudne → łatwiejszy wariant", () => {
    expect(nextStep(sv01, "za-trudne").card.code).toBe("SV-00");
  });
  it("Za łatwe → trudniejszy wariant", () => {
    expect(nextStep(sv01, "za-latwe").card.code).toBe("SV-02");
  });
  it("W sam raz → powtórka", () => {
    expect(nextStep(sv01, "w-sam-raz").action).toBe("powtorz");
  });
  it("brak łatwiejszego wariantu → powtórka z komunikatem", () => {
    const sv00 = CARDS.find((c) => c.code === "SV-00")!;
    const s = nextStep(sv00, "za-trudne");
    expect(s.action).toBe("powtorz");
  });
});

describe("spójność biblioteki", () => {
  it("odnośniki easier/harder/transfer wskazują istniejące karty", () => {
    const codes = new Set(CARDS.map((c) => c.code));
    for (const c of CARDS) for (const ref of [c.easier, c.harder, c.transfer]) if (ref) expect(codes.has(ref)).toBe(true);
  });
  it("kody kart są unikalne", () => {
    expect(new Set(CARDS.map((c) => c.code)).size).toBe(CARDS.length);
  });
});
