import { z } from "zod";
import { selectWithModel } from "@/lib/ai-select";
import { claudeCaller } from "@/lib/claude";
import { selectByRules } from "@/lib/select";

const InputSchema = z.object({
  topic: z.enum(["nogi", "lotka", "serwis"]),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  minutes: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  hasCourt: z.boolean(),
  hasNet: z.boolean(),
  hasPartner: z.boolean(),
  audience: z.enum(["10-12", "13-17", "dorosli"]),
});

export async function POST(request: Request) {
  const parsed = InputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Niepoprawne dane formularza" }, { status: 400 });

  const result =
    process.env.SELECTION_MODE === "rules"
      ? selectByRules(parsed.data)
      : await selectWithModel(parsed.data, claudeCaller());

  // Odpowiadamy tylko kodem karty; treść karta pobiera z biblioteki.
  if (result.kind === "card") {
    return Response.json({ kind: "card", code: result.card.code, reason: result.reason, source: result.source });
  }
  return Response.json(result);
}
