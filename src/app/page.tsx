import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle, } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Runbook RAG | Engineering Knowledge Assistant",
  description: "Explore a RAG portfolio project designed to answer engineering questions using documentation and traceable sources.",
};

const capabilities = [
  {
    title: "Search engineering documentation",
    description: "Find relevant pages across deployment guide,API refereces ad troubleshooting notes.",
  },
  {
    title: "Inspect the evidence",
    description:
      "Trace answers back to the document passages used to generate them.",
  },
  {
    title: "Measure answer quality",
    description:
      "Evaluate retrieval accuracy, answer support, and response time using a repeatable question set.",
  },
];




export default function HomePage() {
  return(
  <div className="min-h-screen bg-background text-foreground">
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <span className="text-lg font-semibold tracking-tight">Runbook RAG </span>

        <Badge variant="secondary">Engineering Knowledge Assistant</Badge>
      </div>
    </header>

    <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <section aria-labelledby="hero-heading" className="max-w-3xl">
          <Badge variant="outline">Currently in development</Badge>

          <h1
            id="hero-heading"
            className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl"
          >
            Engineering answers.
            <span className="block text-muted-foreground">
              Grounded in your documentation.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            Runbook RAG is an engineering knowledge assistant being built to
            retrieve relevant documentation and generate answers with
            inspectable sources.
          </p>

          <a
            href="#capabilities"
            className="mt-8 inline-flex rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Explore the planned capabilities
          </a>
        </section>

        <section
          id="capabilities"
          aria-labelledby="capabilities-heading"
          className="mt-20 scroll-mt-8"
        >
          <h2
            id="capabilities-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            What we are building
          </h2>

          <p className="mt-3 text-muted-foreground">
            Planned capabilities for the complete RAG workflow.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {capabilities.map((capability) => (
              <Card key={capability.title}>
                <CardHeader>
                  <CardTitle>{capability.title}</CardTitle>
                  <CardDescription className="leading-7">
                    {capability.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted-foreground">
          <p>&copy; 2026 Runbook RAG. All rights reserved.</p>
        </div>
      </footer>  
  </div>
  );
}