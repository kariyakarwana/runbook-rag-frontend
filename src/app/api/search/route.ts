import { searchResponseSchema } from "@/lib/search-schema";

export async function POST(request: Request) {
  const backendUrl = process.env.RAG_API_URL;

  if (!backendUrl) {
    return Response.json(
      { error: "The search service is not configured." },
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

  try {
    const upstream = await fetch(
      `${backendUrl.replace(/\/$/, "")}/search`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (upstream.status === 422) {
        return Response.json(
            {
            error:
                "The search request was rejected. Use a nonblank query of up to 1,000 characters, top_k from 1 to 10, and a supported method. For semantic search, try a shorter query if it exceeds the model token limit.",
            },
            { status: 422 },
        );
    }

    if (!upstream.ok) {
      return Response.json(
        { error: "The search backend could not complete the request." },
        { status: 502 },
      );
    }

    const parsed = searchResponseSchema.safeParse(await upstream.json());

    if (!parsed.success) {
      return Response.json(
        { error: "The search backend returned an unexpected response." },
        { status: 502 },
      );
    }

    return Response.json(parsed.data);
  } catch {
    return Response.json(
      {
        error:
            "The search backend is unavailable, timed out, or returned an unreadable response.",
      },
      { status: 502 },
    );
  }
}