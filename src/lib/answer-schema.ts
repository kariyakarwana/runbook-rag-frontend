import { z } from "zod";

export const answerRequestSchema = z
  .object({
    question: z.string().trim().min(1).max(1000),
  })
  .strict();

export const answerResponseSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  retrieval_method: z.literal("hybrid-rrf"),
  sources: z.array(
    z.object({
      label: z.string().regex(/^S[1-9][0-9]*$/),
      chunk_id: z.string().min(1),
      source: z.string().min(1),
      title: z.string(),
      content: z.string().min(1),
    }),
  ),
  omitted_chunks: z.number().int().nonnegative(),
});

export type AnswerResponse = z.infer<typeof answerResponseSchema>;