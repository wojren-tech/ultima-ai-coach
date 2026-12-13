import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { TOPIC_LABELS } from "./cards";
import { cardSummary, type ModelCaller } from "./ai-select";

const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-5-5";

const SYSTEM = `Jesteś ACE, asystentem trenera badmintona marki ULTIMA.
Dostajesz warunki gracza i listę kart ćwiczeń, które już przeszły kontrolę reguł (poziom, czas, kort, partner).
Wybierz jedną kartę, która najlepiej pasuje na najbliższy trening.
Wskazówki: przy pierwszej próbie lepsza jest karta podstawowa niż uproszczony wariant; partner dostępny to argument za kartą w parze; nie wybieraj karty dłuższej niż potrzeba, jeśli krótsza realizuje ten sam cel.
Zwróć wyłącznie kod karty z listy.`;

/** Zwraca funkcję wywołującą Claude albo null, gdy AI jest wyłączone lub brak klucza. */
export function claudeCaller(): ModelCaller | null {
  if (process.env.AI_DISABLED === "1" || !process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic({ timeout: 15_000, maxRetries: 1 });

  return async (input, candidates) => {
    const schema = z.object({
      card_code: z.enum(candidates.map((c) => c.code) as [string, ...string[]]),
    });
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low", format: zodOutputFormat(schema) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: JSON.stringify({
            warunki: {
              temat: TOPIC_LABELS[input.topic],
              poziom: input.level,
              minuty: input.minutes,
              kort: input.hasCourt,
              siatka: input.hasNet,
              partner: input.hasPartner,
              grupa: input.audience,
            },
            karty: candidates.map(cardSummary),
          }),
        },
      ],
    });
    if (response.stop_reason === "refusal") return null;
    return response.parsed_output ?? null;
  };
}
