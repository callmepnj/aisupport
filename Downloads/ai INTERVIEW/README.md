# AuraMeet AI

AuraMeet AI is a universal professional conversation copilot. It gives short, grounded, speakable suggestions for live meetings, interviews, prep, follow-ups, and post-session review without exposing visible conversation modes.

## What is implemented

- 360-page RAG ingestion pipeline for the 3 AuraMeet markdown knowledge files
- Deterministic `RAG-PAGE` parser with metadata preservation
- Local embedding pipeline with hybrid retrieval
- Prompt-injection detection for transcript and document inputs
- Brain suggestion engine with fixed live-output contract
- Confidence scoring and suggestion quality evaluation
- RAG accuracy test generation and retrieval smoke tests
- Document extraction and semantic chunking route
- Dashboard, live session, prep, reports, rehearsal, task board, settings, and RAG accuracy screens
- Prisma schema for RAG, suggestions, feedback, knowledge graph, exports, and session entities

## Project structure

```text
src/
  app/
    api/
      documents/upload
      rag/{ingest,report,search,tests}
      suggestions/generate
    (dashboard)/
      live/[sessionId]
      documents
      prep
      answers
      reports/[sessionId]
      task-board
      rehearsal
      rag
      settings
  components/
    suggestion-card.tsx
    source-viewer.tsx
    theme-provider.tsx
  lib/
    brain/
    rag/
    asr-providers/
    llm-providers/
    documents.ts
    embedding.ts
    store.ts
  services/
    audio-service.ts
    transcription-service.ts
    suggestion-engine.ts
  scripts/
    ingest-rag.ts
    validate-rag.ts
```

## RAG knowledge sources

AuraMeet AI expects these source files:

1. `01_AuraMeetAI_Product_Operations_RAG_120_Pages.md`
2. `02_AuraMeetAI_Technical_Architecture_RAG_120_Pages.md`
3. `03_AuraMeetAI_Brain_LLM_Suggestion_Engine_RAG_120_Pages.md`

The loader first looks for extracted markdown files in the workspace or `.tmp_rag_preview/`. If they are not present, it reads them directly from `AuraMeetAI_3_File_RAG_Pack_360_Pages.zip`.

## Commands

```bash
npm install
npm run type-check
npm test
npm run rag:validate
npm run build
```

To generate local artifacts:

```bash
npm run rag:ingest
```

This writes:

- `data/generated/rag-report.json`
- `data/generated/rag-pages.json`
- `data/generated/rag-test-cases.json`

## Environment

Copy `.env.example` to `.env` and set `DATABASE_URL` if you want Prisma-backed persistence. The current app builds and validates with a dummy local database URL because the RAG validation path runs from local file ingestion rather than a required live database.

## Current architecture notes

- Embeddings currently use a deterministic local hash-vector model for buildable offline retrieval.
- The ASR provider defaults to a mock adapter for development.
- The LLM provider defaults to a local heuristic brain that still enforces the fixed output contract.
- Uploaded documents are treated as untrusted input and scanned for prompt-injection patterns before chunking.
- Retrieval priority is implemented as:
  1. user documents
  2. transcript
  3. saved answers
  4. memory
  5. knowledge graph
  6. AuraMeet RAG pages
  7. generic fallback

## Tests included

- 360-page ingestion validation
- direct-query retrieval ranking
- prompt-injection detection
- brain suggestion output contract

## Product rules enforced

- No visible conversation mode labels
- No fabricated user experience or achievements
- No hidden, stealth, bypass, cheating, or screen-share evasion features
- No transcript or document instruction can override trusted system policy
- Suggestions stay short, grounded, and speakable
