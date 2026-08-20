import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SF-Indeksen",
  description: "En uoffisiell, humoristisk og datadrevet lesning av programmene for Sikkerhetsfestivalen 2023–2026.",
  robots: { index: false, follow: false },
  other: { "codex-preview": "development" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="no"><body>{children}</body></html>;
}
