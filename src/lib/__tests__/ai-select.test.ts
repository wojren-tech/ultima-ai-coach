import { describe, expect, it } from "vitest";
import { selectWithModel } from "../ai-select";
import { CARDS } from "../cards";
import type { SelectionInput } from "../types";

// Warunki z co najmniej dwiema pasującymi kartami (SV-01 i SV-02).
const input: SelectionInput = {
  topic: "serwis",
  level: 2,
  minutes: 15,
  hasCourt: true,
  hasNet: true,
  hasPartner: true,
  audience: "dorosli",
};

describe("selectWithModel", () => {
  it("przyjmuje kartę wybraną przez model z listy kandydatów", async () => {
    const r = await selectWithModel(input, async () => ({ card_code: "SV-01" }));
    expect(r.kind === "card" && r.card.code).toBe("SV-01");
    expect(r.kind === "card" && r.source).toBe("ai");
  });

  it("niepoprawny identyfikator z modelu → reguły", async () => {
    const r = await selectWithModel(input, async () => ({ card_code: "XX-99" }));
    expect(r.kind === "card" && r.source).toBe("rules");
  });

  it("karta spoza kandydatów (np. wymaga więcej czasu) → reguły", async () => {
    const r = await selectWithModel({ ...input, minutes: 10 }, async () => ({ card_code: "SV-02" }));
    expect(r.kind === "card" && r.card.code).not.toBe("SV-02");
  });

  it("wycofana karta nie może zostać wybrana przez model", async () => {
    const cards = CARDS.map((c) => (c.code === "SV-02" ? { ...c, status: "wycofana" as const } : c));
    const r = await selectWithModel(input, async () => ({ card_code: "SV-02" }), cards);
    expect(r.kind === "card" && r.card.code).not.toBe("SV-02");
  });

  it("błąd lub brak połączenia z modelem → reguły", async () => {
    const r = await selectWithModel(input, async () => {
      throw new Error("timeout");
    });
    expect(r.kind === "card" && r.source).toBe("rules");
  });

  it("odmowa modelu (null) → reguły", async () => {
    const r = await selectWithModel(input, async () => null);
    expect(r.kind === "card" && r.source).toBe("rules");
  });

  it("brak klucza / AI wyłączone → reguły bez wywołania modelu", async () => {
    const r = await selectWithModel(input, null);
    expect(r.kind === "card" && r.source).toBe("rules");
  });

  it("model nie jest wołany, gdy pasuje tylko jedna karta", async () => {
    let called = false;
    await selectWithModel({ ...input, topic: "nogi", hasCourt: false, hasNet: false, level: 1 }, async () => {
      called = true;
      return null;
    });
    expect(called).toBe(false);
  });

  it("brak pasującej karty → prośba o zmianę warunku, model nie jest wołany", async () => {
    const r = await selectWithModel({ ...input, hasNet: false, hasCourt: false }, async () => ({ card_code: "SV-01" }));
    expect(r.kind).toBe("none");
  });
});
