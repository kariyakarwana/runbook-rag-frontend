"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  searchResponseSchema,
  type SearchMethod,
  type SearchResponse,
} from "@/lib/search-schema";

export function EvidenceSearch() {
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState<SearchMethod>("keyword");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const pending = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending.current) return;

    const cleanedQuery = query.trim();

    if (!cleanedQuery) {
      setData(null);
      setError("Enter a question or some keywords.");
      return;
    }

    pending.current = true;
    setIsLoading(true);
    setError(null);
    setData(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: cleanedQuery,
          top_k: 3,
          method,
        }),
        signal: AbortSignal.timeout(15_000),
      });

      const body: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "Search failed. Please try again.";

        throw new Error(message);
      }

      const parsed = searchResponseSchema.safeParse(body);

      if (!parsed.success) {
        throw new Error("The search response has an unexpected format.");
      }

      setData(parsed.data);
    } catch (caught) {
      if (caught instanceof Error && caught.name === "TimeoutError") {
        setError("The search timed out. Please try again.");
      } else {
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not complete the search.",
        );
      }
    } finally {
      pending.current = false;
      setIsLoading(false);
    }
  }

  const resultMethodLabel =
    data?.retrieval_method === "keyword-coverage"
      ? "keyword search"
      : "semantic search";

  let statusMessage = "Enter a query to inspect the available evidence.";

  if (isLoading) {
    statusMessage = "Searching the documentation...";
  } else if (error) {
    statusMessage = "Search unsuccessful. Please review the error and retry.";
  } else if (data) {
    statusMessage = `${data.results.length} passages found for “${data.query}” using ${resultMethodLabel}.`;
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={isLoading} className="space-y-2">
          <legend className="text-sm font-medium">
            Retrieval method
          </legend>

          <div className="flex flex-wrap gap-5">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="retrieval-method"
                value="keyword"
                checked={method === "keyword"}
                onChange={() => setMethod("keyword")}
                className="size-4 accent-primary"
              />
              Keyword
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="retrieval-method"
                value="semantic"
                checked={method === "semantic"}
                onChange={() => setMethod("semantic")}
                className="size-4 accent-primary"
              />
              Semantic
            </label>
          </div>
        </fieldset>

        <div className="space-y-2">
          <label
            htmlFor="search-query"
            className="block text-sm font-medium"
          >
            Engineering question or keywords
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              id="search-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="For example: production rollback"
              maxLength={1000}
              required
              disabled={isLoading}
              aria-describedby="search-help"
            />

            <Button
              type="submit"
              disabled={isLoading || !query.trim()}
            >
              {isLoading ? "Searching..." : "Search evidence"}
            </Button>
          </div>
        </div>

        <p id="search-help" className="text-sm text-muted-foreground">
          Searches the demonstration documents. No AI answer is generated yet.
        </p>
      </form>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <p role="status" className="text-sm text-muted-foreground">
        {statusMessage}
      </p>

      {data?.retrieval_method === "semantic-cosine" && (
        <p className="text-sm text-muted-foreground">
          These are the nearest passages by embedding similarity. They may
          not answer your question; similarity is not answer confidence.
        </p>
      )}

      {data && data.results.length === 0 && (
        <p>
          {data.retrieval_method === "keyword-coverage"
            ? "No keyword matches found. Try different wording."
            : "No passages returned."}
        </p>
      )}

      <div className="space-y-4" aria-busy={isLoading}>
        {data?.results.map((hit, index) => (
          <Card key={hit.chunk_id}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>
                  {index + 1}. {hit.title}
                </CardTitle>

                <Badge variant="secondary">
                  {data.retrieval_method === "keyword-coverage"
                    ? `Keyword coverage: ${(hit.score * 100).toFixed(0)}%`
                    : `Cosine similarity: ${hit.score.toFixed(3)}`}
                </Badge>
              </div>

              <p className="break-all text-sm text-muted-foreground">
                {hit.source} · Chunk {hit.chunk_index + 1}
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-7">
                {hit.content}
              </p>

              {data.retrieval_method === "keyword-coverage" && (
                <p className="text-xs text-muted-foreground">
                  Matched terms: {hit.matched_terms.join(", ")}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}