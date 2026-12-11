import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "ULTIMA AI Coach",
  description: "Jedno ćwiczenie na dziś. Zobacz pokaz, spróbuj na korcie, porównaj próby.",
};

export const viewport: Viewport = {
  themeColor: "#0f1115",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="flex items-center justify-between px-5 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.2em]">
            ULTIMA <span className="text-accent">AI COACH</span>
          </Link>
          <Link href="/postep" className="text-sm text-muted underline-offset-4 hover:underline">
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
