import Link from "next/link";
import { CARDS, TOPIC_LABELS } from "@/lib/cards";

export default function Home() {
  const featured = CARDS.find((c) => c.code === "SV-01")!;
  return (
    <div className="space-y-8 pt-4">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold leading-tight">Jedno ćwiczenie na dziś</h1>
        <p className="text-muted">
          Wybierz cel i czas. Zobacz krótki pokaz, spróbuj na korcie i porównaj swoje próby. Bez konta, za darmo.
        </p>
        <Link
          href="/dobor"
          className="block rounded-2xl bg-accent px-5 py-4 text-center text-lg font-semibold text-accent-ink"
        >
          Dobierz ćwiczenie
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Misja od trenera</h2>
        <Link href={`/k/${featured.code}?src=start`} className="block rounded-2xl bg-surface p-5">
          <div className="text-xs text-muted">{TOPIC_LABELS[featured.topic]}</div>
          <div className="mt-1 text-xl font-semibold">{featured.title}</div>
          <div className="mt-1 text-sm text-muted">
            {featured.minutes} min • Kort • Sam lub w parze
          </div>
        </Link>
      </section>
    </div>
  );
}
