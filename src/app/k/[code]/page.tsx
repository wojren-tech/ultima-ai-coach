import Link from "next/link";
import { notFound } from "next/navigation";
import { CARDS, getCard, TOPIC_LABELS } from "@/lib/cards";
import { Suspense } from "react";
import { CardRunner } from "./CardRunner";
import { Cue } from "./Cue";

export function generateStaticParams() {
  return CARDS.map((c) => ({ code: c.code }));
}

export default async function CardPage(props: PageProps<"/k/[code]">) {
  const { code } = await props.params;
  const card = getCard(code);
  if (!card) notFound();

  if (card.status !== "opublikowana") {
    return (
      <div className="space-y-4 pt-4">
        <h1 className="text-2xl font-bold">To ćwiczenie jest chwilowo niedostępne</h1>
        <p className="text-muted">Trener poprawia tę kartę. Wybierz inne ćwiczenie.</p>
        <Link href="/dobor" className="underline">Dobierz ćwiczenie</Link>
      </div>
    );
  }

  const partnerLabel =
    card.partner === "brak" ? "Sam" : card.partner === "opcjonalnie" ? "Sam lub w parze" : "W parze";

  return (
    <article className="space-y-6 pt-2">
      <div>
        <div className="text-xs uppercase tracking-wider text-muted">{TOPIC_LABELS[card.topic]}</div>
        <h1 className="mt-1 text-3xl font-bold">{card.title}</h1>
        <div className="mt-1 text-sm text-muted">
          {card.minutes} min • {card.needsCourt ? "Kort" : "Bez kortu"} • {partnerLabel}
        </div>
      </div>

      <div className="flex aspect-[9/12] items-center justify-center rounded-2xl bg-surface-2 text-center text-sm text-muted">
        {card.video?.src ? (
          <video src={card.video.src} controls playsInline muted className="h-full w-full rounded-2xl object-cover" />
        ) : (
          <div className="px-6">
            <div className="text-4xl">▶</div>
            <div className="mt-2">Pokaż ruch • {card.video?.durationSec ?? 20} s</div>
            <div className="mt-1 text-xs">{card.video?.caption ?? "Pokaz w przygotowaniu"}</div>
          </div>
        )}
      </div>

      <section className="rounded-2xl bg-surface p-5">
        <div className="text-xs uppercase tracking-wider text-accent">Wskazówka trenera</div>
        <Suspense fallback={<p className="mt-1 text-lg">{card.cue}</p>}>
          <Cue cue={card.cue} cueKids={card.cueKids} />
        </Suspense>
      </section>

      <ol className="space-y-3">
        {card.steps.map((s, i) => (
          <li key={i} className="rounded-2xl bg-surface p-5">
            <div className="text-xs font-semibold text-muted">{s.minutes} MIN</div>
            <div className="mt-1 font-semibold">{s.title}</div>
            <p className="mt-1 text-sm text-muted">{s.text}</p>
          </li>
        ))}
      </ol>

      <section className="rounded-2xl bg-surface p-5 text-sm">
        <div className="font-semibold">Przed startem</div>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          {card.warmupRequired && <li>Zrób rozgrzewkę przed tym zadaniem.</li>}
          <li>{card.safety}</li>
          <li>Przy bólu przerwij próbę i powiedz trenerowi.</li>
          <li>Sprzęt: {card.equipment.join(", ")}.</li>
        </ul>
      </section>

      <CardRunner card={card} />
    </article>
  );
}
