import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "ULTIMA AI Coach",
  description: "Jedno ćwiczenie na dziś. Zobacz pokaz, spróbuj na korcie, porównaj próby.",
};

export const viewport: Viewport = {
  themeColor: "#1a1a1a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${inter.variable} ${oswald.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="flex items-center justify-between px-5 py-4">
          <Link href="/" className="font-display text-lg font-bold uppercase tracking-[0.15em]">
            ULTIMA <span className="text-accent">AI COACH</span>
          </Link>
          <Link href="/postep" className="font-display text-sm uppercase text-foreground underline-offset-4 hover:underline">
            Moje próby
          </Link>
        </header>
        <main className="mx-auto w-full max-w-md flex-1 px-5 pb-10">{children}</main>
        <footer className="px-5 pb-6 text-center text-xs text-muted">
          Makieta pilotażu. Treść kart to szkic do akceptacji trenera.
        </footer>
      </body>
    </html>
  );
}
