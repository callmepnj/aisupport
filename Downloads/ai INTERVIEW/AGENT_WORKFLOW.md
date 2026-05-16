# AuraMeet AI - Agent Workflow & Implementation Guide

## Project Overview
AuraMeet AI is a production-grade universal meeting and interview assistant that provides real-time, context-aware suggestions without requiring the user to select modes or categories.

**Core Principle**: One intelligent assistant that understands every professional conversation naturally.

---

## Phase 1: Project Setup & Architecture

### 1.1 Technology Stack
**Frontend:**
- Next.js 15+ (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Framer Motion (animations)
- Zustand (state management)
- React Hook Form + Zod (forms)
- Lucide React (icons)

**Backend:**
- Next.js API routes with async handlers
- PostgreSQL (hosted on Supabase or self-hosted)
- Prisma ORM
- Redis (for session caching)
- WebSocket (via Next.js API routes)
- Server-Sent Events (for streaming)

**AI & ML:**
- Streaming speech-to-text (provider-agnostic)
- LLM provider abstraction (OpenAI, Anthropic, etc.)
- RAG pipeline with embeddings
- Hybrid search (semantic + keyword)
- Session memory management

**Audio & Speech:**
- Web Audio API for microphone capture
- AudioContext for streaming
- Provider abstraction for ASR (Whisper, Deepgram, AssemblyAI)

### 1.2 Database Schema
Models:
- **User** - authentication & settings
- **Workspace** - multi-tenant isolation
- **Session** - meeting session metadata
- **TranscriptChunk** - incremental transcript pieces
- **UploadedDocument** - user's reference materials
- **DocumentChunk** - chunked & embedded documents
- **Suggestion** - AI-generated real-time suggestions
- **ImportantMoment** - detected key points
- **MeetingSummary** - post-session summary
- **ActionItem** - extracted follow-ups & tasks
- **SavedAnswer** - user's reusable responses
- **MemoryItem** - persistent cross-session memory
- **FeedbackReport** - user feedback & improvement tracking

### 1.3 Project Structure
```
aurameet-ai/
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── sessions/
│   │   ├── (live)/
│   │   │   ├── session/[id]/page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── sessions/
│   │   │   ├── transcription/
│   │   │   ├── suggestions/
│   │   │   ├── documents/
│   │   │   ├── rag/
│   │   │   └── follow-ups/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   ├── live-session/
│   │   ├── ui/
│   │   └── shared/
│   ├── lib/
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── asr-providers/
│   │   ├── llm-providers/
│   │   ├── rag/
│   │   ├── utils.ts
│   │   └── constants.ts
│   ├── hooks/
│   ├── types/
│   ├── services/
│   │   ├── audio-service.ts
│   │   ├── transcription-service.ts
│   │   ├── suggestion-engine.ts
│   │   ├── rag-service.ts
│   │   ├── memory-service.ts
│   │   └── report-generator.ts
│   └── styles/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
├── tests/
├── .env.local
├── .env.example
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── package.json
└── README.md
```

---

## Phase 2: Core Features Implementation

### 2.1 Dashboard (Landing Hub)
**Features:**
- Quick-start button: "Start Live Session"
- Document upload card
- Recent sessions list (sortable by date, duration, type auto-detected)
- Saved answers quick-access
- Meeting summaries archive
- Action items dashboard
- Improvement insights
- Settings gear icon

**No Mode Selection**: Dashboard shows unified view regardless of conversation type.

### 2.2 Universal Live Session Screen
**Main Layout:**

**Left Panel (Transcript)**
- Real-time transcript stream
- Speaker turn indicators (if multi-speaker detected)
- Scrollable transcript history
- Highlight important phrases automatically
- Timestamp for each chunk

**Center Panel (Current Help)**
- Current Moment (what's happening)
- Suggested Direction (how to respond)
- Talking Points (3 key points)
- Example Phrase (sample response)
- Smart Follow-up (suggested question)
- Careful note (only if needed)
- All refreshes in ~2 seconds

**Right Panel (Context & Notes)**
- Document excerpts (from uploaded RAG)
- Manual notes input
- Auto-detected action items list
- Key decisions
- Inline reminders

**Bottom Status Bar**
- Mic status indicator (listening/muted/error)
- Session timer
- Pause/Resume buttons
- End Session button
- Transcript sync status
- AI thinking indicator

### 2.3 Audio Recognition Pipeline
**Flow:**
1. Request microphone permission (with privacy notice)
2. Capture audio via Web Audio API
3. Stream chunks (16-bit PCM, 16kHz)
4. Send to ASR provider (with fallback)
5. Return interim + final transcripts
6. Store incrementally
7. Handle low confidence gracefully
8. Noise detection & warning

**ASR Provider Abstraction:**
```typescript
interface ASRProvider {
  startStream(): Promise<void>;
  sendChunk(audio: ArrayBuffer): Promise<void>;
  onInterimTranscript(callback: (text: string) => void): void;
  onFinalTranscript(callback: (text: string) => void): void;
  endStream(): Promise<void>;
}
```

Implementations:
- Whisper (OpenAI)
- Deepgram
- AssemblyAI
- Local Whisper
- Fallback to batch transcription

### 2.4 Universal Suggestion Engine
**Does NOT:**
- Classify conversation into categories
- Show mode labels
- Ask user to pick a mode
- Segment into "behavioral" vs "technical"

**Does:**
- Continuously understand context
- Detect what's being asked
- Retrieve relevant documents
- Generate targeted suggestions
- Provide example phrases
- Suggest follow-up questions
- Track important moments
- Extract action items
- Identify risks or missing context

**Output Format (always the same):**
```
Current Moment: [What's happening]
Suggested Direction: [How to respond]
Talking Points:
- Point 1
- Point 2
- Point 3
Example Phrase: "[Sample natural response]"
Smart Follow-up: "[Question to ask]"
Careful: [Only if needed]
```

**Execution:**
- Triggered by completed transcript sentence
- Uses RAG for document context
- Uses session memory for consistency
- Uses conversation history for coherence
- Response within 2 seconds
- Streamed to UI

### 2.5 Document Upload & RAG
**Upload Support:**
- Resume (PDF, DOCX, TXT)
- Job description
- Portfolio links/text
- GitHub README
- Client brief
- Meeting agenda
- Product documentation
- Previous notes
- Custom text

**Processing:**
1. Extract text (with OCR for images)
2. Clean & normalize
3. Chunk intelligently (semantic boundaries)
4. Generate embeddings (e.g., via OpenAI)
5. Store in vector DB (Supabase pgvector)
6. Create keyword index (full-text search)

**Retrieval (Hybrid Search):**
1. Semantic similarity search
2. Keyword relevance matching
3. Merge & rank results
4. Return top 3-5 chunks
5. Include source attribution (quiet)

**In-Session Usage:**
- Automatically retrieve relevant chunks
- Feed into suggestion engine
- Show source as "From resume", "From notes", etc.
- Prevent hallucination

### 2.6 All-in-One Memory System
**Cross-Session Memory:**
- Previous Q&A patterns
- Weak answer areas
- Client requirements
- Pricing discussions
- Technical topics
- Commitment tracking
- Objection patterns
- Important contact names
- Recurring themes

**In-Session Memory:**
- Current speaker context
- Document context
- Previous answers in this session
- User preferences detected

**Storage:**
- Supabase database
- Redis cache (hot memory)
- Semantic indexing (for recall)

**Usage in Suggestions:**
```
"Last time they asked about delivery. You said 2 weeks. Keep consistent."
"This client's priority is reliability over speed. Lead with that."
```

### 2.7 Saved Answer Bank
**Reusable Responses:**
- Personal introduction
- Project explanation
- Pricing discussion
- Timeline explanation
- Technical explanation
- Company/service pitch
- Objection handling
- Negotiation points
- Follow-up response

**Each Answer Has:**
- Short version (1-2 sentences)
- Medium version (3-5 sentences)
- Detailed version (full explanation)
- Keywords (for detection)
- Last updated date
- Usage counter

**UI:**
- Quick-add from session (save current transcript segment)
- Edit existing answers
- Search/filter by keyword
- Insert during live session (optional)
- Version history

### 2.8 Live Notes
**Manual Notes:**
- User can type freely
- Auto-save with debounce
- Searchable

**Auto-Detection (no labels shown):**
- Important point (marked as such for report)
- Decision made
- Action item
- Deadline
- Objection raised
- Requirement stated
- Question asked
- Risk identified
- Follow-up needed

**Display:**
- Right panel shows extracted items
- No classification popups
- Natural integration
- Editable notes

### 2.9 Post-Session Report
**Automatic Generation:**
- Clean summary (500-1000 words)
- Questions asked (list)
- Strong moments (what went well)
- Weak moments (areas to improve)
- Missed opportunities
- Key decisions made
- Action items (with ownership)
- Follow-up message draft
- Topics to improve (without labels)
- Suggested saved answers to create

**Report is Useful for:**
- Any session type (job interview, sales call, client meeting, etc.)
- No mode detection required
- User gets same structure for all sessions
- No awkward "HR mode report" vs "sales report"

### 2.10 Follow-Up Generator
**Multiple Formats:**
- Professional email
- WhatsApp message
- LinkedIn connection message
- Client recap
- Recruiter follow-up
- Meeting summary
- Proposal message
- Thank-you note
- Internal meeting summary

**Generation:**
- Uses session transcript
- Uses notes & decisions
- Uses action items
- Tone matches context (formal for client, casual for peer)
- Pre-filled, user editable
- One-click copy

### 2.11 Settings & Privacy
**User Settings:**
- Dark/light mode toggle
- Microphone preference
- Default ASR provider
- LLM model preference
- Auto-save notes
- Notification preferences
- Privacy level (local-only vs cloud)

**Privacy Features:**
- Explicit microphone permission notice
- Record toggle (visual indicator when recording)
- Session delete option
- Export transcript/summary
- Privacy policy
- Data retention settings
- No background tracking

---

## Phase 3: Implementation Checklist

### 3.1 Project Initialization
- [ ] Create Next.js app with TypeScript
- [ ] Configure Tailwind CSS
- [ ] Add shadcn/ui
- [ ] Set up environment variables
- [ ] Configure authentication (NextAuth or Supabase)
- [ ] Set up Prisma with PostgreSQL
- [ ] Create database migrations

### 3.2 Frontend Components
- [ ] Dashboard layout
- [ ] Live session layout (3-panel)
- [ ] Navigation/sidebar
- [ ] Auth pages (login/signup)
- [ ] Settings page
- [ ] Session history page
- [ ] Upload interface
- [ ] Saved answers page
- [ ] Post-session report page
- [ ] Follow-up generator page

### 3.3 Backend API Routes
- [ ] /api/sessions - CRUD
- [ ] /api/transcription/start - Initialize
- [ ] /api/transcription/stream - WebSocket or SSE
- [ ] /api/suggestions - Generate
- [ ] /api/documents/upload - File handling
- [ ] /api/documents/process - Extract & embed
- [ ] /api/rag/search - Retrieve chunks
- [ ] /api/notes - Save/retrieve
- [ ] /api/actions - Extract items
- [ ] /api/report/generate - Post-session
- [ ] /api/follow-up/generate - Multiple formats

### 3.4 Services (Business Logic)
- [ ] AudioService (microphone capture)
- [ ] TranscriptionService (ASR abstraction)
- [ ] SuggestionEngine (core AI)
- [ ] RAGService (document retrieval)
- [ ] MemoryService (cross-session)
- [ ] ReportGenerator (summaries)
- [ ] FollowUpGenerator (templates)

### 3.5 Testing
- [ ] Unit tests (services)
- [ ] Integration tests (API routes)
- [ ] E2E tests (user flows)
- [ ] Performance tests (real-time constraints)
- [ ] Audio pipeline tests
- [ ] RAG retrieval tests
- [ ] UI component tests

### 3.6 Quality Assurance
- [ ] TypeScript strict mode
- [ ] ESLint + Prettier
- [ ] All lint errors fixed
- [ ] All TypeScript errors fixed
- [ ] Production build successful
- [ ] Dark/light mode working
- [ ] Mobile responsive
- [ ] Accessibility audit

---

## What Has Been Built (This Session)

### Completed:
1. ✅ Agent workflow document (this file)
2. ✅ Project structure planned
3. ✅ Database schema designed
4. ✅ Feature specifications detailed
5. ✅ Implementation roadmap created

### To Be Built (Next Agent):
1. Next.js project setup
2. Prisma schema & database migrations
3. Dashboard UI components
4. Live session UI layout
5. Microphone capture service
6. ASR provider abstraction
7. Universal suggestion engine
8. Document upload & RAG pipeline
9. Saved answer bank UI
10. Post-session report generator
11. Follow-up generator
12. Privacy & security features
13. Complete testing suite
14. UI polish & bug fixes

---

## What Was Removed / Changed

### NOT Building (Intentionally Excluded):
- ❌ Separate interview mode, sales mode, HR mode, client mode, startup mode
- ❌ Mode selection/switching UI
- ❌ Category classification labels ("behavioral", "technical", "sales", "HR")
- ❌ Stealth features, hidden recording, screen-share evasion
- ❌ Resume fabrication or experience generation
- ❌ Automatic answers (only suggestions, user speaks)
- ❌ Cheating/bypass features
- ❌ Over-animated, childish UI

### Why:
The entire product design prioritizes one unified intelligent assistant that understands context naturally without forcing users into predefined categories.

---

## Agent Handoff for Next Session

**For the next agent to continue smooth implementation:**

1. **Reference this file** as the master plan
2. **Follow the Phase structure** (Phase 1 = setup, Phase 2 = features, Phase 3 = checklist)
3. **Start with Phase 1** (project initialization)
4. **Work through components systematically**
5. **Update this document** as features are built
6. **Maintain the todo list** with actual progress
7. **Test each feature before moving to next**
8. **When stuck, reference the requirements** in this document
9. **No mode selection logic** should ever be added
10. **All features must work for ANY conversation type** without requiring user to specify

**Key Files to Create:**
- `src/app/layout.tsx` - Root layout
- `src/app/(dashboard)/page.tsx` - Dashboard
- `src/app/(live)/session/[id]/page.tsx` - Live session
- `prisma/schema.prisma` - Database schema
- `src/services/audio-service.ts` - Audio capture
- `src/services/transcription-service.ts` - ASR abstraction
- `src/services/suggestion-engine.ts` - Core AI logic
- `src/services/rag-service.ts` - Document retrieval
- `src/lib/asr-providers/` - Provider implementations
- `src/lib/llm-providers/` - LLM abstraction

**Success Criteria:**
- User can start a live session
- Microphone captures audio
- Transcription streams in real-time
- Suggestions update every 2 seconds
- Documents can be uploaded
- RAG retrieves relevant context
- Post-session report generates
- Follow-ups can be created in multiple formats
- UI is responsive and polished
- All tests pass
- No TypeScript/lint errors
- Ready for production deployment

---

## Questions for Next Agent

When continuing:
1. Which ASR provider should be the default? (Recommend: OpenAI Whisper for quality)
2. Which LLM provider for suggestions? (Recommend: OpenAI GPT-4o or Claude)
3. Supabase or self-hosted PostgreSQL? (Recommend: Supabase for speed)
4. Need authentication? (Recommend: Supabase Auth)
5. Analytics/monitoring desired? (Recommend: PostHog or LogRocket)

