import { z } from "zod";

const searchHitSchema = z.object({
  chunk_id: z.string(),
  source: z.string(),
  title: z.string(),
  document_hash: z.string(),
  chunk_index: z.number().int().nonnegative(),
  start_word: z.number().int().nonnegative(),
  end_word: z.number().int().nonnegative(),
  content: z.string(),
  score: z.number().min(-1).max(1),
  matched_terms: z.array(z.string()),
});

export const searchResponseSchema = z.discriminatedUnion(
  "retrieval_method",
  [
    z.object({
      query: z.string(),
      retrieval_method: z.literal("keyword-coverage"),
      results: z.array(
        searchHitSchema.extend({
          score: z.number().min(0).max(1),
        }),
      ).max(10),
    }),
    z.object({
      query: z.string(),
      retrieval_method: z.literal("semantic-cosine"),
      results: z.array(searchHitSchema).max(10),
    }),
  ],
);

export type SearchResponse = z.infer<typeof searchResponseSchema>;
export type SearchMethod = "keyword" | "semantic";