import type { Metadata } from "next";
import Link from "next/link";

import { EvidenceSearch } from "@/components/evidence-search";

export const metadata: Metadata = {
  title: "Evidence Search | Runbook RAG",
  description: "Search engineering documentation and inspect source passages.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <Link href="/" className="text-sm underline underline-offset-4">
        Back to home
      </Link>

      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Search the evidence
        </h1>

        <p className="text-muted-foreground">
            Compare keyword and semantic retrieval, then inspect the source passages.
        </p>
      </header>

      <EvidenceSearch />

      <Link href="/ask" className="text-sm underline underline-offset-4">
        Ask Runbook
      </Link>
    </main>
  );
}