"use client";

import { useSearchParams } from "next/navigation";

/** Wskazówka w stylu wybranym w formularzu (?styl=10-12 → prostszy język). */
export function Cue({ cue, cueKids }: { cue: string; cueKids?: string }) {
  const kids = useSearchParams().get("styl") === "10-12";
  return <p className="mt-1 text-lg">{kids && cueKids ? cueKids : cue}</p>;
}
