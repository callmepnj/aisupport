# NEXT AGENT HANDOFF - AuraMeet AI

**Priority Level**: HIGH - Ready for immediate implementation  
**Current Phase**: Foundation Complete → Phase 7 (Audio & Transcription)  
**Handoff Date**: May 15, 2026

---

## 🎯 WHAT YOU NEED TO KNOW

### Project Overview
**AuraMeet AI** is a production-grade universal meeting and interview assistant that:
- Provides real-time transcription and AI suggestions
- Works for ANY professional conversation (job interviews, client meetings, sales calls, etc.)
- Does NOT use modes, labels, or classification
- Is privacy-first, ethical, and transparent

### Key Differentiator
Unlike tools that force you to select "interview mode," "sales mode," etc., AuraMeet AI is ONE universal intelligent assistant that understands context naturally.

---

## 📁 PROJECT STRUCTURE

The foundation is complete and well-organized:

```
aurameet-ai/
├── src/
│   ├── app/                    # Next.js App Router (navigation & pages)
│   ├── components/             # React components (start with ui/button.tsx)
│   ├── services/               # Business logic (NEXT: audio, transcription, suggestions)
│   ├── lib/                    # Utilities & configuration
│   │   ├── store.ts           # Zustand state management ✅ READY
│   │   ├── db.ts              # Prisma client ✅ READY
│   │   ├── utils.ts           # 50+ helper functions ✅ READY
│   │   ├── constants.ts       # All app constants ✅ READY
│   │   └── asr-providers/     # NEXT: ASR abstraction
│   ├── types/                 # TypeScript types ✅ COMPLETE
│   ├── hooks/                 # Custom hooks (create as needed)
│   └── styles/                # CSS ✅ COMPLETE
├── prisma/
│   └── schema.prisma          # Database models ✅ 14 MODELS READY
├── public/                    # Static files
├── tests/                     # Test files
└── CONFIG FILES              # All configured ✅
```

---

## 🚀 IMMEDIATE NEXT STEPS

### Step 1: Verify Installation
```bash
cd "c:\Users\praka\Downloads\ai INTERVIEW"
npm install
npm run prisma:generate
```

### Step 2: Start Development Server
```bash
npm run dev
```
Visit `http://localhost:3000` - You should see landing page with navigation.

### Step 3: Verify Project Structure
- [ ] Landing page loads (`/`)
- [ ] Dashboard loads (`/dashboard`)
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] Navigation works

---

## 📋 PHASE 7: AUDIO & TRANSCRIPTION (YOUR MAIN TASK)

### 7.1 Audio Service (`src/services/audio-service.ts`)

**What it should do:**
1. Request microphone permission with clear UI
2. Capture audio using Web Audio API
3. Convert audio to 16-bit PCM, 16kHz mono
4. Create 500ms audio chunks
5. Send chunks to ASR provider
6. Handle microphone errors gracefully

**Start with this structure:**
```typescript
export class AudioService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  
  async requestMicrophonePermission(): Promise<boolean> {
    // Request & handle permission
  }
  
  startRecording(onChunkReady: (chunk: ArrayBuffer) => void): Promise<void> {
    // Start capturing audio
  }
  
  stopRecording(): void {
    // Stop capturing
  }
  
  resumeRecording(): void {
    // Resume if paused
  }
  
  pauseRecording(): void {
    // Pause temporarily
  }
}
```

### 7.2 ASR Provider Abstraction (`src/lib/asr-providers/`)

**What it should do:**
1. Define base interface all providers implement
2. Support streaming transcription
3. Return interim and final transcripts
4. Include confidence scores

**Structure:**
```
src/lib/asr-providers/
├── index.ts              # Factory pattern for provider selection
├── base.ts              # Base interface (abstract class)
├── openai-whisper.ts    # OpenAI Whisper implementation (PRIMARY)
├── deepgram.ts          # Deepgram implementation
├── assemblyai.ts        # AssemblyAI implementation
└── local-whisper.ts     # Local fallback
```

**Base interface template:**
```typescript
export interface IASRProvider {
  streamTranscribe(
    audioStream: ReadableStream<ArrayBuffer>,
    onInterim: (text: string) => void,
    onFinal: (text: string, confidence: number) => void
  ): Promise<void>;
  
  batchTranscribe(audioData: ArrayBuffer): Promise<string>;
  
  getProvider(): string;
}
```

### 7.3 Transcription Service (`src/services/transcription-service.ts`)

**What it should do:**
1. Manage ASR provider integration
2. Handle streaming audio chunks
3. Save transcript chunks to database
4. Manage session state
5. Handle errors and fallbacks

---

## 🗣️ SUGGESTION ENGINE (Phase 8 Preview)

The engine must NOT classify conversations:
- ❌ NO "Interview Mode" detection
- ❌ NO "Sales Mode" label
- ❌ NO category assignments
- ✅ Just understand context naturally

**Input**: Transcript + uploaded documents + session memory  
**Output**: Single suggestion with:
```
- Current Moment (what's happening)
- Suggested Direction (how to respond)
- Talking Points (3 key points)
- Example Phrase (sample response)
- Smart Follow-up (question to ask)
- Careful (only if needed)
```

---

## 🛢️ DATABASE

**Ready to use:**
```prisma
// All 14 models are defined in prisma/schema.prisma
// Key models:
- User, Workspace
- Session, TranscriptChunk, LiveNote
- Suggestion, ImportantMoment
- UploadedDocument, DocumentChunk
- SavedAnswer, MemoryItem
- MeetingSummary, ActionItem
- FollowUpMessage, FeedbackReport
```

**To use:**
```typescript
import { db } from '@/lib/db';

// Create session
const session = await db.session.create({
  data: { userId, workspaceId, title }
});

// Save transcript chunk
await db.transcriptChunk.create({
  data: {
    sessionId,
    text: "transcript text",
    interim: false,
    confidence: 0.95
  }
});
```

---

## 🎨 UI COMPONENTS

**Already created:**
- ✅ `Button` component with variants

**Need to create:**
- TranscriptPanel
- SuggestionCard
- StatusBar
- DocumentContext
- ActionItemsList
- LiveNotesInput
- etc.

**Pattern to follow** (use shadcn/ui as reference):
```typescript
// src/components/ui/component-name.tsx
import * as React from 'react';
import { cn } from '@/lib/utils';

interface ComponentProps extends React.HTMLAttributes<HTMLDivElement> {
  // your props
}

export const Component = React.forwardRef<HTMLDivElement, ComponentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("base classes", className)} {...props} />
  )
);
Component.displayName = 'Component';
```

---

## 🔑 ENVIRONMENT VARIABLES

File: `.env.local` (create from `.env.example`)

**Essential for Phase 7:**
```env
# For testing locally
OPENAI_API_KEY=sk-your-api-key
ASR_PROVIDER=openai_whisper
DATABASE_URL=postgresql://user:pass@localhost:5432/aurameet_ai
```

**Optional for now:**
- DEEPGRAM_API_KEY
- ASSEMBLYAI_API_KEY
- Supabase keys

---

## 🧪 TESTING YOUR WORK

### Quick Test
```bash
# Start dev server
npm run dev

# In another terminal, check for errors
npm run lint
npm run type-check
```

### Manual Test
1. Go to `http://localhost:3000/dashboard/session/new`
2. Click "Start Recording"
3. Check if microphone permission is requested
4. Verify audio is being captured
5. Check if transcription is appearing in real-time

---

## 📚 KEY FILES TO UNDERSTAND

Before starting, read these (they're already created):

1. **Types** - `src/types/index.ts`
   - All TypeScript interfaces
   - What data looks like

2. **State Management** - `src/lib/store.ts`
   - SessionStore - current session state
   - UIStore - theme/sidebar state
   - How to access: `useSessionStore()` or `useUIStore()`

3. **Constants** - `src/lib/constants.ts`
   - Audio settings
   - API routes
   - Error messages
   - All configuration

4. **Database** - `prisma/schema.prisma`
   - 14 models defined
   - Relationships established
   - Fields documented

5. **Utilities** - `src/lib/utils.ts`
   - 50+ helper functions
   - Use them! Don't reinvent the wheel

---

## ⚠️ CRITICAL CONSTRAINTS

1. **NO MODE SELECTION**
   - Never ask user to choose "interview" or "sales"
   - Never label suggestions with category
   - One universal system, always

2. **NO FABRICATION**
   - Never generate fake experience
   - Never lie about user's background
   - Ground everything in:
     - Uploaded documents
     - Session transcript
     - Stored memory
     - Explicit user input

3. **PRIVACY FIRST**
   - Explicit microphone permission
   - Record toggle visible
   - No background tracking
   - Users can delete sessions
   - Export data on demand

4. **PERFORMANCE**
   - Suggestions within 2 seconds
   - Transcript updates < 1 second
   - No UI freezing
   - Support 60+ minute sessions

---

## 🤝 WORKING WITH STATE

### Recording a Session
```typescript
import { useSessionStore } from '@/lib/store';

function SessionComponent() {
  const { startRecording, addTranscriptChunk } = useSessionStore();
  
  const handleStart = () => {
    startRecording();
    // Audio service will call addTranscriptChunk as transcripts arrive
  };
}
```

### Accessing Current Session
```typescript
const { currentSession, isRecording, transcriptChunks } = useSessionStore();
```

### Adding Suggestions
```typescript
const { setSuggestion } = useSessionStore();

setSuggestion({
  id: 'suggestion-1',
  sessionId: 'session-1',
  currentMoment: 'They asked about your experience',
  suggestedDirection: 'Explain your background clearly',
  talkingPoints: ['Point 1', 'Point 2', 'Point 3'],
  examplePhrase: 'I built...',
  smartFollowUp: 'What would you like to know?',
  careful: null,
  createdAt: new Date(),
});
```

---

## 📊 PROGRESS TRACKING

**Checklist for Phase 7 Completion:**

- [ ] Audio service captures microphone input
- [ ] Audio chunks are formatted correctly (16-bit PCM, 16kHz)
- [ ] ASR provider abstraction is implemented
- [ ] OpenAI Whisper provider works
- [ ] Streaming transcription returns interim + final
- [ ] Transcript chunks are saved to database
- [ ] Confidence scores are tracked
- [ ] Error handling for microphone denied
- [ ] Error handling for ASR failures
- [ ] Fallback batch transcription works
- [ ] Session state updates with transcript
- [ ] TypeScript strict mode passes
- [ ] ESLint passes
- [ ] No console errors

---

## 🔗 REFERENCE DOCUMENTS

Read these in order:

1. **AGENT_WORKFLOW.md** - Master blueprint of entire system
2. **IMPLEMENTATION_STATUS.md** - What's done, what's left
3. **README.md** - User-facing documentation
4. **Schema (prisma/schema.prisma)** - Database structure

---

## ❓ IF YOU GET STUCK

### Common Issues

**"Module not found"**
- Run `npm install`
- Check import paths in `tsconfig.json`

**"OPENAI_API_KEY not found"**
- Create `.env.local` from `.env.example`
- Add your actual API key

**"Database connection error"**
- Ensure PostgreSQL is running
- Check `DATABASE_URL` in `.env.local`
- Run `npm run prisma:migrate`

**"TypeScript errors"**
- Run `npm run type-check` to see all errors
- All types are defined in `src/types/index.ts`

---

## 📞 SUMMARY FOR AGENT

You need to:
1. ✅ Verify project runs (should work already)
2. 🔨 Build audio capture service
3. 🔨 Build ASR provider abstraction  
4. 🔨 Build transcription service
5. 🔨 Test real-time streaming
6. ✅ Move to Phase 8 (Live Session UI)

**Estimated Time**: 6-8 hours for experienced developer

**Key Success Metric**: User can click "Start Recording", give microphone permission, speak into mic, and see real-time transcript appearing on screen.

---

## ✨ YOU'VE GOT THIS

The foundation is solid. The architecture is sound. The requirements are clear. No mode selection mess, no fabrication risk, no ethical compromises.

Just build the audio pipeline, integrate with ASR providers, and make it work beautifully.

**Ready to make professional conversations better?** 🎯

---

**Handoff Status**: COMPLETE  
**Project Status**: Foundation ✅ → Phase 7 Ready 🚀  
**Next Agent**: Please confirm receipt and begin Phase 7 implementation
