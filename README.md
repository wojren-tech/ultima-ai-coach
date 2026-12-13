# ULTIMA AI Coach – makieta pilotażu

Aplikacja mobilna w przeglądarce (PWA) według dokumentu „ULTIMA AI COACH – Projekt dla Wojtka”.
Gracz otwiera link lub QR, wybiera cel i warunki, dostaje jedną kartę ćwiczenia, zapisuje wynik na swoim telefonie.

## Co jest w makiecie

- `/` – start i „misja od trenera”
- `/dobor` – formularz: temat, poziom, czas, kort, siatka, partner, styl instrukcji
- `/k/[kod]` – karta ćwiczenia (pokaz wideo, wskazówka, kroki, bezpieczeństwo, wynik, „Za łatwe / W sam raz / Za trudne”)
- `/postep` – porównanie prób zapisanych tylko na urządzeniu, z usuwaniem

## Dobór ćwiczeń (ACE)

1. Reguły (`src/lib/select.ts`) odsiewają karty niepasujące poziomem, czasem, kortem, siatką, partnerem i grupą wiekową.
2. Jeśli pasuje więcej niż jedna karta, Claude (`src/lib/claude.ts`) wybiera jeden kod z tej listy (structured output, enum kodów).
3. `src/lib/ai-select.ts` przyjmuje tylko kod z listy; błąd, odmowa, timeout lub brak klucza → reguły. Uzasadnienie dla gracza powstaje z szablonu.
4. Bez sieci formularz dobiera regułami na telefonie.

Zmienne środowiskowe: patrz `.env.example`. `SELECTION_MODE=rules` wyłącza AI dla całej usługi.

## Treść

`src/lib/cards.ts` zawiera **szkice** 7 kart napisane od zera. Każda wymaga akceptacji trenera ULTIMY.
Nie kopiujemy tekstów, rysunków ani tabel z materiałów BWF (prawa autorskie BWF, „All rights reserved”).

## Uruchomienie

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # testy doboru
npm run build
```

## Dalej

Edytor kart z obiegiem akceptacji (Supabase), wideo (Bunny/Cloudflare Stream), dobór przez Claude API z walidacją identyfikatorów, testy 30 scenariuszy, wdrożenie na Vercel.
