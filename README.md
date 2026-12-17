# Runbook RAG · Web application

[![Frontend CI](https://github.com/kariyakarwana/runbook-rag-frontend/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kariyakarwana/runbook-rag-frontend/actions/workflows/ci.yml)
[FastAPI backend](https://github.com/kariyakarwana/runbook-rag-backend) · [Demo walkthrough](docs/demo.md)

An engineering documentation assistant for three fictional runbooks. Ask an operational question, open a citation and check the original instructions. Use the search page to compare what keyword and semantic retrieval find before involving a language model.

## Run locally

Start the [backend](https://github.com/kariyakarwana/runbook-rag-backend#try-it-locally) on port 8000. Use Node.js 26 and pnpm 12.23.0 to match the project configuration.

```shell
git clone https://github.com/kariyakarwana/runbook-rag-frontend.git
cd runbook-rag-frontend
pnpm install --frozen-lockfile
```

Create `.env.local` beside `package.json` with the FastAPI base URL.

```dotenv
RAG_API_URL=http://127.0.0.1:8000
```

Use the base URL without `/api`. The Next.js server reads this value. Keep the Groq key in the backend environment. Restart the development server after changing configuration.

```shell
pnpm dev --port 3001
```

Open [the home page](http://localhost:3001). Port 3001 leaves port 3000 available for another application.

| Page | Try this | What to inspect |
| --- | --- | --- |
| [Search](http://localhost:3001/search) | `expired access token` | Matched terms and keyword coverage |
| [Search](http://localhost:3001/search) | `How do I restore an earlier release?` | Ranked passages and cosine similarity |
| [Ask](http://localhost:3001/ask) | `Who approves a production rollback and what database compatibility check is required?` | Two roles supported by different documents |

Search works without a Groq key. Ask sends a question and retrieved evidence to a hosted model through the backend. Use fictional data only.

## Request flow

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant Route as Next.js route
    participant API as FastAPI
    User->>UI: Submit question or search
    UI->>Route: POST JSON
    Route->>Route: Validate input with Zod
    alt Invalid input
        Route-->>UI: Return validation error
    else Valid input
        Route->>API: Forward to search or answer
        API-->>Route: Return JSON
        Route->>Route: Check response schema
        Route-->>UI: Return data or handled error
        UI-->>User: Show passages, citations or error
    end
```

The browser calls same-origin routes. Next.js forwards requests to FastAPI and validates the response before returning it. TypeScript checks application code during development. Zod checks JSON received at runtime.

| Responsibility | Source |
| --- | --- |
| Search form and result cards | [EvidenceSearch](src/components/evidence-search.tsx) |
| Question form, answer and citation links | [Runbook answer](src/components/runbook-answer.tsx) |
| Server-side requests | [Search route](src/app/api/search/route.ts) · [Answer route](src/app/api/answer/route.ts) |
| Runtime contracts | [Search schema](src/lib/search-schema.ts) · [Answer schema](src/lib/answer-schema.ts) |
| Reusable interface components | [shadcn/ui components](src/components/ui) styled with Tailwind CSS |

## Check a change

Run the same checks as [Frontend CI](.github/workflows/ci.yml) from the project root.

```shell
pnpm exec eslint .
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm build
```

Generating route types before the TypeScript check makes the check reproducible on a fresh checkout. Follow the [manual walkthrough](docs/demo.md) to exercise the live API, citation links and failure states.
