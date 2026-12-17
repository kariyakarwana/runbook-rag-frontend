import {
  answerRequestSchema,
  answerResponseSchema,
} from "@/lib/answer-schema";

export async function POST(request: Request) {
  const backendUrl = process.env.RAG_API_URL;

  if (!backendUrl) {
    return Response.json(
      { error: "The answer service is not configured." },
      { status: 500 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "The request must contain valid JSON." },
      { status: 400 },
    );
  }

  const input = answerRequestSchema.safeParse(body);

  if (!input.success) {
    return Response.json(
      { error: "Enter a question containing 1 to 1,000 characters." },
      { status: 422 },
    );
  }

  try {
    const upstream = await fetch(
      `${backendUrl.replace(/\/$/, "")}/answer`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.data),
        cache: "no-store",
        signal: AbortSignal.timeout(45_000),
      },
    );

    if (upstream.status === 422) {
      return Response.json(
        {
          error:
            "The question was rejected. Try shortening it to fit the embedding model's input limit.",
        },
        { status: 422 },
      );
    }

    if (!upstream.ok) {
      return Response.json(
        {
          error:
            "The backend could not produce a validated answer. Please try again later.",
        },
        { status: 502 },
      );
    }

    const parsed = answerResponseSchema.safeParse(
      await upstream.json(),
    );

    if (!parsed.success) {
      return Response.json(
        { error: "The backend returned an unexpected response." },
        { status: 502 },
      );
    }

    return Response.json(parsed.data);
  } catch (error) {
    const timedOut =
      error instanceof Error && error.name === "TimeoutError";

    return Response.json(
      {
        error: timedOut
          ? "Answer generation took too long. Please try again later."
          : "The answer service is unavailable or returned an unreadable response.",
      },
      { status: timedOut ? 504 : 502 },
    );
  }
}