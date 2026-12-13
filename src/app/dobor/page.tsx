"use client";

import Link from "next/link";
import { useState } from "react";
import { Choice } from "@/components/Choice";
import { getCard, TOPIC_LABELS } from "@/lib/cards";
import { selectByRules, type SelectionResult } from "@/lib/select";
import type { Audience, Level, Minutes, SelectionInput, Topic } from "@/lib/types";

export default function DoborPage() {
  const [input, setInput] = useState<SelectionInput>({
    topic: "serwis",
    level: 1,
    minutes: 10,
    hasCourt: true,
    hasNet: true,
    hasPartner: false,
    audience: "13-17",
  });
  const [result, setResult] = useState<SelectionResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function choose() {
    setLoading(true);
    try {
      const res = await fetch("/api/dobor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const card = data.kind === "card" ? getCard(data.code) : undefined;
      if (data.kind === "card" && card) setResult({ kind: "card", card, reason: data.reason, source: data.source });
      else if (data.kind === "none") setResult({ kind: "none", hint: data.hint });
      else setResult(selectByRules(input));
    } catch {
      // Brak sieci na hali: dobór regułami na telefonie.
      setResult(selectByRules(input));
    } finally {
      setLoading(false);
    }
  }
  const set = <K extends keyof SelectionInput>(k: K, v: SelectionInput[K]) => {
    setInput((s) => ({ ...s, [k]: v }));
    setResult(null);
  };

  return (
    <div className="space-y-6 pt-2">
      <h1 className="text-2xl font-bold">Dobierz ćwiczenie</h1>

      <Choice<Topic>
        label="Co chcesz poćwiczyć?"
        value={input.topic}
        onChange={(v) => set("topic", v)}
        options={(Object.keys(TOPIC_LABELS) as Topic[]).map((t) => ({ value: t, label: TOPIC_LABELS[t] }))}
      />
      <Choice<Level>
        label="Poziom"
        value={input.level}
        onChange={(v) => set("level", v)}
        options={[
          { value: 1, label: "Podstawowy" },
          { value: 2, label: "Średni" },
          { value: 3, label: "Zaawansowany" },
        ]}
      />
      <Choice<Minutes>
        label="Ile masz czasu?"
        value={input.minutes}
        onChange={(v) => set("minutes", v)}
        options={[10, 15, 20].map((m) => ({ value: m as Minutes, label: `${m} min` }))}
      />
      <Choice<boolean>
        label="Masz kort?"
        value={input.hasCourt}
        onChange={(v) => {
          set("hasCourt", v);
          if (!v) set("hasNet", false);
        }}
        options={[
          { value: true, label: "Tak" },
          { value: false, label: "Nie" },
        ]}
      />
      {input.hasCourt && (
        <Choice<boolean>
          label="Jest rozstawiona siatka?"
          value={input.hasNet}
          onChange={(v) => set("hasNet", v)}
          options={[
            { value: true, label: "Tak" },
            { value: false, label: "Nie" },
          ]}
        />
      )}
      <Choice<boolean>
        label="Masz partnera?"
        value={input.hasPartner}
        onChange={(v) => set("hasPartner", v)}
        options={[
          { value: false, label: "Ćwiczę sam" },
          { value: true, label: "Tak" },
        ]}
      />
      <Choice<Audience>
        label="Styl instrukcji"
        value={input.audience}
        onChange={(v) => set("audience", v)}
        options={[
          { value: "10-12", label: "Prosty (10–12)" },
          { value: "13-17", label: "Młodzież" },
          { value: "dorosli", label: "Dorosły" },
        ]}
      />

      <button
        type="button"
        onClick={choose}
        disabled={loading}
        className="cta w-full px-5 py-4 text-lg disabled:opacity-60"
      >
        {loading ? "ACE dobiera…" : "Pokaż ćwiczenie →"}
      </button>

      {result?.kind === "card" && (
        <Link
          href={`/k/${result.card.code}?styl=${input.audience}`}
          className="block panel border-accent p-5"
        >
          <div className="eyebrow">ACE proponuje</div>
          <div className="mt-1 text-xl font-semibold">{result.card.title}</div>
          <div className="mt-1 text-sm text-muted">{result.reason}</div>
          <div className="mt-3 text-sm font-semibold"><span className="font-display uppercase text-accent">Otwórz kartę →</span></div>
        </Link>
      )}
      {result?.kind === "none" && (
        <div role="status" className=" panel p-5 text-sm">
          Brak ćwiczenia dla tych warunków. {result.hint}
        </div>
      )}
    </div>
  );
}
