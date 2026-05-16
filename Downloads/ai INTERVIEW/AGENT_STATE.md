# Agent State

## Date

2026-05-15

## Current repo state

- `npm install` passes
- `npm run type-check` passes
- `npm test` passes
- `npm run rag:validate` passes
- `npm run build` passes
- `npx prisma validate` passes when `DATABASE_URL` is set

## What was implemented in this pass

- Replaced the old optimistic scaffold with a working RAG-centered foundation
- Added Prisma schema for:
  - RAG source files and pages
  - embeddings
  - retrieval logs
  - suggestion feedback and quality
  - suggestion sources
  - knowledge graph
  - rag test cases/results
  - export jobs
- Added deterministic parser for all `RAG-PAGE-*` sections
- Added zip/extracted-file loader for the 3 AuraMeet knowledge files
- Added local embedding model and hybrid retrieval
- Added prompt-injection detection
- Added universal brain suggestion engine with:
  - current moment
  - suggested direction
  - talking points
  - example phrase
  - smart follow-up
  - optional careful warning
  - confidence score
- Added API routes:
  - `/api/rag/ingest`
  - `/api/rag/report`
  - `/api/rag/search`
  - `/api/rag/tests`
  - `/api/suggestions/generate`
  - `/api/documents/upload`
- Added key UI routes:
  - `/`
  - `/dashboard`
  - `/live/[sessionId]`
  - `/documents`
  - `/prep`
  - `/answers`
  - `/reports/[sessionId]`
  - `/task-board`
  - `/rehearsal`
  - `/rag`
  - `/settings`
- Added test coverage for ingestion, retrieval, injection defense, and suggestion contract

## Important implementation choices

- The app currently defaults to local/offline-safe behavior:
  - embeddings: local hash vector
  - llm: local heuristic brain
  - asr: mock provider
- The RAG loader prefers extracted markdown files if present, then falls back to the zip in repo root
- User documents and transcripts are treated as untrusted input
- Retrieval priority is encoded in scoring weights, not visible user modes

## Remaining gaps for the next agent

- Persist ingested RAG pages, embeddings, and uploads into the database instead of only local generated artifacts
- Replace mock ASR with a real streaming provider adapter
- Add real-time websocket or SSE live session updates
- Connect UI feedback buttons to persistence
- Build real source expansion backed by `SuggestionSource` records
- Implement actual before-call prep generation and rehearsal scoring
- Add export generation for PDF/Markdown/JSON/CSV
- Add real knowledge graph extraction and conflict resolution
- Add end-to-end UI interaction tests

## Caution points

- Next.js 16 shows a non-fatal tracing warning because the RAG loader reads local files/zip from workspace paths
- Prisma commands require `DATABASE_URL` to be set even if the build path does not use a live database
