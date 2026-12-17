# Runbook RAG demo and manual checks

[Frontend setup](../README.md) · [Backend repository](https://github.com/kariyakarwana/runbook-rag-backend)

Start both servers and open [the health endpoint](http://127.0.0.1:8000/health). Expect `status` to be `ok`. Keep the browser on the local demo and use the fictional runbooks.

## 1. Compare retrieval methods

Open [Search](http://localhost:3001/search). Search for `production rollback` with **Keyword**, then run the same query with **Semantic**. Compare the order, source filenames and text of the returned passages.

Keyword coverage measures the fraction of distinct query terms found. Cosine similarity measures alignment between embeddings. Neither is a probability that the passage answers the question.

## 2. Check an answer against two sources

Open [Ask](http://localhost:3001/ask) and submit this question.

> Who approves a production rollback and what database compatibility check is required?

Open each citation and verify that it jumps to the matching evidence card. Source numbers may vary. Check the facts by filename.

| Source | Expected evidence |
| --- | --- |
| `incidents.md` | The incident owner approves a production rollback. |
| `deployment.md` | The deployment owner checks migration compatibility first. Database migrations must not be reversed automatically. |

The evidence panel lists all passages supplied to the model. An uncited passage can appear there. If the model assigns both responsibilities to the same person, record a factual error even when every link works.

## 3. Try an unsupported question

Ask “What is the monthly salary of the deployment owner?” The job title appears in the runbooks, but the salary does not. Expect the assistant to say it lacks enough information. An invented salary is a failed check.

## 4. Diagnose integration issues

| Symptom | Check |
| --- | --- |
| Service is unconfigured | Verify `RAG_API_URL` in the frontend `.env.local` and restart Next.js. |
| Search and Ask both fail | Check FastAPI startup, port 8000 and the server-side base URL. |
| Search works but Ask fails | Check the backend Groq configuration, quota and generation logs. |
| A long query returns 422 | Shorten the query. Embedding token limits can be reached before the character limit. |
| Ask returns 504 | The answer route waits up to 45 seconds. A citation repair can require a second provider request. |

For a portfolio demonstration, capture the search comparison and the cited answer with evidence visible. Crop out browser account details, credentials and terminal logs.
