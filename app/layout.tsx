import type { Metadata } from "next";
import Link from "next/link";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading"
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://llm-prompt-version-control.com"),
  title: "PromptVC | Git-Style Version Control for LLM System Prompts",
  description:
    "Store, diff, rollback, and A/B test Claude, GPT, and Gemini system prompts across deployments.",
  openGraph: {
    title: "PromptVC | Git-Style Version Control for LLM System Prompts",
    description:
      "See exactly which prompt edit caused regressions. Ship prompt changes with confidence.",
    type: "website",
    url: "https://llm-prompt-version-control.com"
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptVC",
    description:
      "Git-style version control for LLM system prompts with diff, rollback, and A/B testing."
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${headingFont.variable} ${monoFont.variable}`}>
      <body className="min-h-screen text-[var(--text)] [font-family:var(--font-heading)] antialiased">
        <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
          <header className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/80 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="text-xl font-semibold tracking-tight">
                PromptVC
              </Link>
              <nav className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-muted)]">
                <Link
                  href="/dashboard"
                  className="rounded-md border border-[var(--border)] px-3 py-1.5 hover:border-[var(--primary)] hover:text-[var(--text)]"
                >
                  Dashboard
                </Link>
                <Link
                  href="/success"
                  className="rounded-md border border-[var(--border)] px-3 py-1.5 hover:border-[var(--primary)] hover:text-[var(--text)]"
                >
                  Unlock Access
                </Link>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
