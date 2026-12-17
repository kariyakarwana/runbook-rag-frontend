import type { Metadata } from "next";
import Link from "next/link";

import { RunbookAnswer } from "@/components/runbook-answer";

export const metadata: Metadata = {
  title: "Ask Runbook | Runbook RAG",
  description:
    "Ask engineering questions and inspect the documentation used in each answer.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AskPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <nav className="flex gap-5 text-sm">
        <Link href="/" className="underline underline-offset-4">
          Home
        </Link>
        <Link href="/search" className="underline underline-offset-4">
          Evidence search
        </Link>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Ask Runbook
        </h1>
        <p className="text-muted-foreground">
          Ask about deployments, authentication, and incident response.
          Follow each citation to inspect the original evidence.
        </p>
      </header>

      <RunbookAnswer />
    </main>
  );
}