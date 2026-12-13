import Link from "next/link";
import { CARDS, TOPIC_LABELS } from "@/lib/cards";

export default function Home() {
  const featured = CARDS.find((c) => c.code === "SV-01")!;
  return (
    <div className="space-y-8 pt-4">
      <section className="space-y-3">
        <h1 className="font-display text-5xl font-bold leading-none">
          <span className="outline-word">Jedno</span> <span className="text-accent">ćwiczenie</span>
          <br />
          na dziś
        </h1>
        <p className="text-muted">
          Wybierz cel i czas. Zobacz krótki pokaz, spróbuj na korcie i porównaj swoje próby. Bez konta, za darmo.
        </p>
        <Link
          href="/dobor"
          className="block cta px-5 py-4 text-lg"
        >
          Dobierz ćwiczenie →
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="eyebrow">Misja od trenera</h2>
        <Link href={`/k/${featured.code}?src=start`} className="block panel p-5">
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
