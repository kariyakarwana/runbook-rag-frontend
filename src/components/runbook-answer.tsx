"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  answerResponseSchema,
  type AnswerResponse,
} from "@/lib/answer-schema";

function AnswerText({ data }: { data: AnswerResponse }) {
  const suppliedLabels = new Set(
    data.sources.map((source) => source.label),
  );

  // Support citation links and simple bold text.
  // Other text is displayed normally, without interpreting HTML.
  const parts = data.answer.split(
    /(\[S[1-9][0-9]*\]|\*\*[^*]+\*\*)/g,
  );

  return (
    <p className="whitespace-pre-wrap break-words text-sm leading-7">
      {parts.map((part, index) => {
        const citation = /^\[(S[1-9][0-9]*)\]$/.exec(part);

        if (citation && suppliedLabels.has(citation[1])) {
          const label = citation[1];

          return (
            <a
              key={index}
              href={`#evidence-${label}`}
              aria-label={`Read source ${label}`}
              className="mx-1 font-medium text-primary underline underline-offset-4"
            >
              {part}
            </a>
          );
        }

        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }

        return part;
      })}
    </p>
  );
}

export function RunbookAnswer() {
  const [question, setQuestion] = useState("");
  const [data, setData] = useState<AnswerResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const pending = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending.current) return;

    const cleanedQuestion = question.trim();

    if (!cleanedQuestion) {
      setData(null);
      setError("Enter a question about the demonstration runbooks.");
      return;
    }

    pending.current = true;
    setIsLoading(true);
    setData(null);
    setError(null);

    try {
      const response = await fetch("/api/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleanedQuestion }),
        signal: AbortSignal.timeout(50_000),
      });

      const body: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "Could not generate an answer.";

        throw new Error(message);
      }

      const parsed = answerResponseSchema.safeParse(body);

      if (!parsed.success) {
        throw new Error("The answer response has an unexpected format.");
      }

      setData(parsed.data);
    } catch (caught) {
      setError(
        caught instanceof Error && caught.name === "TimeoutError"
          ? "The request timed out. Please try again later."
          : caught instanceof Error
            ? caught.message
            : "Could not complete the request.",
      );
    } finally {
      pending.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="runbook-question" className="text-sm font-medium">
          Your engineering question
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            id="runbook-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Who approves a production rollback?"
            maxLength={1000}
            required
            disabled={isLoading}
            aria-describedby="answer-help"
          />

          <Button
            type="submit"
            disabled={isLoading || !question.trim()}
          >
            {isLoading ? "Generating..." : "Ask Runbook"}
          </Button>
        </div>

        <p id="answer-help" className="text-sm text-muted-foreground">
          Answers use fictional demonstration runbooks. Open the citations
          to check the supporting passages.
        </p>
      </form>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <p role="status" className="text-sm text-muted-foreground">
        {isLoading
          ? "Retrieving evidence and generating an answer..."
          : data
            ? "Answer received. Review its supporting evidence below."
            : "Ask a question to begin."}
      </p>

      <div aria-busy={isLoading} className="space-y-6">
        {data && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Answer</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.question}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <AnswerText data={data} />

                <p className="text-xs text-muted-foreground">
                  Generated answers can contain mistakes. Citations identify
                  supplied sources; they do not guarantee every claim is
                  supported.
                </p>
              </CardContent>
            </Card>

            <section aria-labelledby="evidence-heading" className="space-y-4">
              <div className="space-y-2">
                <h2 id="evidence-heading" className="text-xl font-semibold">
                  Supplied evidence
                </h2>
                <p className="text-sm text-muted-foreground">
                  All passages sent to the model, including any it did not cite.
                </p>
              </div>

              {data.sources.length === 0 && (
                <p className="text-sm">No evidence was supplied.</p>
              )}

              {data.sources.map((source) => (
                <Card
                  key={source.label}
                  id={`evidence-${source.label}`}
                  tabIndex={-1}
                  className="scroll-mt-6 target:ring-2 target:ring-primary"
                >
                  <CardHeader>
                    <CardTitle>
                      [{source.label}] {source.title}
                    </CardTitle>
                    <p className="break-all text-sm text-muted-foreground">
                      {source.source}
                    </p>
                  </CardHeader>

                  <CardContent>
                    <p className="whitespace-pre-wrap break-words text-sm leading-7">
                      {source.content}
                    </p>
                  </CardContent>
                </Card>
              ))}

              {data.omitted_chunks > 0 && (
                <p className="text-sm text-muted-foreground">
                  {data.omitted_chunks} unique passages were omitted to fit
                  the context budget.
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}