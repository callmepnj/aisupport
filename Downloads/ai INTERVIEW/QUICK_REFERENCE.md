# AuraMeet AI - Quick Reference Guide

## 🗂️ PROJECT STRUCTURE AT A GLANCE

```
c:\Users\praka\Downloads\ai INTERVIEW\
│
├── 📄 Core Files
│   ├── package.json                 # Dependencies & scripts
│   ├── tsconfig.json               # TypeScript config (STRICT MODE)
│   ├── next.config.ts              # Next.js config
│   ├── tailwind.config.ts          # Tailwind CSS config
│   ├── postcss.config.js           # PostCSS config
│   ├── .eslintrc.json              # ESLint rules
│   ├── .prettierrc.json            # Code formatting
│   ├── .env.example                # Environment variables
│   │
│   ├── README.md                   # User guide
│   ├── AGENT_WORKFLOW.md           # Master blueprint (100+ KB)
│   ├── IMPLEMENTATION_STATUS.md    # Phase breakdown
│   ├── NEXT_AGENT_HANDOFF.md       # Clear next steps
│   └── PROJECT_COMPLETION_SUMMARY.md # This session's work
│
├── 📁 prisma/
│   └── schema.prisma               # Database models (14 models, READY)
│
├── 📁 src/
│   │
│   ├── 📁 app/                     # Next.js App Router
│   │   ├── layout.tsx              # Root layout (fonts, styles)
│   │   ├── page.tsx                # Landing page
│   │   ├── 📁 (dashboard)/         # Dashboard routes
│   │   │   ├── layout.tsx          # Dashboard layout with sidebar
│   │   │   └── page.tsx            # Dashboard homepage
│   │   ├── 📁 (live)/              # Live session routes (TO BUILD)
│   │   └── 📁 api/                 # API routes (TO BUILD)
│   │
│   ├── 📁 components/              # React components
│   │   ├── 📁 ui/                  # shadcn/ui components
│   │   │   └── button.tsx          # Button component (example)
│   │   ├── 📁 dashboard/           # Dashboard components (TO BUILD)
│   │   ├── 📁 live-session/        # Live session components (TO BUILD)
│   │   └── 📁 shared/              # Shared components (TO BUILD)
│   │
│   ├── 📁 services/                # Business logic
│   │   ├── audio-service.ts        # (TO BUILD) Microphone capture
│   │   ├── transcription-service.ts# (TO BUILD) ASR integration
│   │   ├── suggestion-engine.ts    # (TO BUILD) AI suggestions
│   │   ├── rag-service.ts          # (TO BUILD) Document retrieval
│   │   ├── report-generator.ts     # (TO BUILD) Summary generation
│   │   └── memory-service.ts       # (TO BUILD) Cross-session memory
│   │
│   ├── 📁 lib/                     # Utilities & config
│   │   ├── db.ts                   # Prisma client (READY)
│   │   ├── store.ts                # Zustand stores (READY)
│   │   ├── constants.ts            # App constants (READY)
│   │   ├── utils.ts                # 50+ utility functions (READY)
│   │   ├── 📁 asr-providers/       # (TO BUILD)
│   │   │   ├── index.ts            # Factory pattern
│   │   │   ├── base.ts             # Base interface
│   │   │   ├── openai-whisper.ts   # OpenAI implementation
│   │   │   ├── deepgram.ts         # Deepgram implementation
│   │   │   └── assemblyai.ts       # AssemblyAI implementation
│   │   └── 📁 llm-providers/       # (TO BUILD)
│   │       ├── index.ts            # Factory pattern
│   │       ├── base.ts             # Base interface
│   │       ├── openai.ts           # OpenAI implementation
│   │       └── anthropic.ts        # Anthropic implementation
│   │
│   ├── 📁 types/                   # TypeScript types
│   │   └── index.ts                # All types (50+ interfaces, READY)
│   │
│   ├── 📁 hooks/                   # Custom React hooks
│   │   └── (TO CREATE AS NEEDED)
│   │
│   └── 📁 styles/                  # CSS
│       └── globals.css             # Global styles (READY)
│
└── 📁 public/                      # Static assets
    └── (TO ADD)
```

---

## 🔑 KEY FILES TO KNOW

### 1. Types (`src/types/index.ts`) 🎯
**Use this to understand the data model:**
- User, Workspace
- Session, TranscriptChunk
- Suggestion, ImportantMoment
- SavedAnswer, MemoryItem
- And 6 more models

```typescript
// Example - all types are here
import type { Session, Suggestion, ActionItem } from '@/types';
```

### 2. Constants (`src/lib/constants.ts`) 🎯
**All configuration in one place:**
- Audio settings
- ASR providers list
- LLM models
- API routes mapping
- Error messages

```typescript
import { ASR_PROVIDERS, API_ROUTES, ERROR_MESSAGES } from '@/lib/constants';
```

### 3. Store (`src/lib/store.ts`) 🎯
**Zustand state management:**
- SessionStore (recording, suggestions, transcript, notes)
- UIStore (theme, sidebar)

```typescript
import { useSessionStore, useUIStore } from '@/lib/store';

// In component
const { isRecording, addTranscriptChunk } = useSessionStore();
const { isDarkMode, toggleDarkMode } = useUIStore();
```

### 4. Database (`src/lib/db.ts`) 🎯
**Prisma client singleton:**
```typescript
import { db } from '@/lib/db';

// Use it
const session = await db.session.create({ data: {...} });
const transcript = await db.transcriptChunk.findMany({
  where: { sessionId: 'xyz' }
});
```

### 5. Utils (`src/lib/utils.ts`) 🎯
**50+ helper functions:**
```typescript
import {
  cn,                    // Merge classes
  formatDuration,        // "01:45" from 105 seconds
  truncateText,         // "Hello wo..." 
  copyToClipboard,      // Copy text
  parseJSON,            // Safe JSON parsing
  debounce,             // Debounce function
  retry,                // Retry with backoff
  validateEmail,        // Email validation
  downloadFile,         // Download as file
} from '@/lib/utils';
```

---

## 📊 SCHEMA OVERVIEW

14 Database Models:

| Model | Purpose | Status |
|-------|---------|--------|
| User | Authentication | Ready |
| Workspace | Multi-tenant | Ready |
| Session | Meeting container | Ready |
| TranscriptChunk | Incremental transcript | Ready |
| Suggestion | AI recommendations | Ready |
| ImportantMoment | Detected key points | Ready |
| UploadedDocument | Reference materials | Ready |
| DocumentChunk | Embeddings/chunks | Ready |
| SavedAnswer | Reusable responses | Ready |
| MemoryItem | Cross-session memory | Ready |
| LiveNote | Manual notes | Ready |
| MeetingSummary | Post-session report | Ready |
| ActionItem | Tasks & follow-ups | Ready |
| FollowUpMessage | Follow-up templates | Ready |

---

## 🚀 DEVELOPMENT WORKFLOW

### Starting Work
```bash
cd "c:\Users\praka\Downloads\ai INTERVIEW"
npm install        # Install dependencies
npm run dev        # Start dev server
```

### Running Commands
```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run lint          # Check for linting errors
npm run type-check    # Check TypeScript errors
npm test              # Run tests
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Create migrations
```

### Checking Everything
```bash
npm run type-check    # Should pass
npm run lint          # Should pass
npm test              # Should pass
npm run build         # Should succeed
```

---

## 🧠 STATE MANAGEMENT QUICK START

### SessionStore
```typescript
const {
  // State
  currentSession,
  isRecording,
  isPaused,
  transcriptChunks,
  fullTranscript,
  currentSuggestion,
  actionItems,
  liveNotes,
  importantMoments,
  documentContext,
  
  // Actions
  setCurrentSession,
  startRecording,
  stopRecording,
  pauseRecording,
  resumeRecording,
  addTranscriptChunk,
  setSuggestion,
  addActionItem,
  addLiveNote,
  addImportantMoment,
  reset,
} = useSessionStore();
```

### UIStore
```typescript
const {
  isDarkMode,
  theme,
  sidebarOpen,
  toggleDarkMode,
  setTheme,
  toggleSidebar,
} = useUIStore();
```

---

## 🛢️ DATABASE QUICK START

```typescript
import { db } from '@/lib/db';

// Create
const session = await db.session.create({
  data: {
    userId: 'user-1',
    workspaceId: 'ws-1',
    title: 'Interview with Acme',
    status: 'recording',
  },
});

// Read one
const session = await db.session.findUnique({
  where: { id: 'session-1' },
});

// Read many
const sessions = await db.session.findMany({
  where: { userId: 'user-1' },
  orderBy: { createdAt: 'desc' },
  take: 10,
});

// Update
await db.session.update({
  where: { id: 'session-1' },
  data: { status: 'ended', duration: 1800 },
});

// Delete
await db.session.delete({
  where: { id: 'session-1' },
});
```

---

## 🎨 COMPONENTS QUICK START

### Creating a Component
```typescript
// src/components/my-component.tsx
import React from 'react';
import { cn } from '@/lib/utils';

interface MyComponentProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export const MyComponent = React.forwardRef<HTMLDivElement, MyComponentProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'base-classes',
        variant === 'primary' && 'primary-styles',
        size === 'sm' && 'sm-styles',
        className
      )}
      {...props}
    />
  )
);
MyComponent.displayName = 'MyComponent';
```

### Using a Component
```typescript
import { MyComponent } from '@/components/my-component';

export function Page() {
  return <MyComponent variant="primary" size="lg">Content</MyComponent>;
}
```

---

## 🔌 API ROUTES QUICK START

### Creating an API Route
```typescript
// src/app/api/my-route/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const result = await db.session.create({
      data: body,
    });
    
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get('userId');
  
  const sessions = await db.session.findMany({
    where: { userId: userId || undefined },
  });
  
  return NextResponse.json({ success: true, data: sessions });
}
```

---

## 📝 NEXT STEPS CHECKLIST

### Phase 7: Audio & Transcription
- [ ] Create `src/services/audio-service.ts`
- [ ] Create `src/lib/asr-providers/base.ts`
- [ ] Create `src/lib/asr-providers/openai-whisper.ts`
- [ ] Create `src/services/transcription-service.ts`
- [ ] Create ASR API routes
- [ ] Test microphone capture
- [ ] Test real-time transcription

### Phase 8: Live Session UI
- [ ] Create `src/app/(live)/session/[id]/page.tsx`
- [ ] Create live session components
- [ ] Integrate with audio service
- [ ] Display real-time transcript
- [ ] Add status bar

### Phase 9: Suggestion Engine
- [ ] Create `src/services/suggestion-engine.ts`
- [ ] Create `src/lib/llm-providers/base.ts`
- [ ] Create `src/lib/llm-providers/openai.ts`
- [ ] Integrate with LLM provider
- [ ] Test suggestion generation

---

## 🎯 IMPORTANT PRINCIPLES

### ✅ DO THIS
- Use Zustand for state (useSessionStore, useUIStore)
- Use Prisma for database (db.model.action())
- Use utilities from lib/utils.ts
- Organize components by feature
- Import types from @/types
- Follow TypeScript strict mode
- Write accessible code
- Keep suggestions short (< 2 seconds)

### ❌ DON'T DO THIS
- Don't hardcode values (use constants.ts)
- Don't duplicate utility functions (use utils.ts)
- Don't create mode selection UI
- Don't lie about user experience
- Don't track users secretly
- Don't break TypeScript strict mode
- Don't write CSS (use Tailwind)
- Don't commit with lint errors

---

## 💡 TIPS & TRICKS

### Quick Debug
```bash
npm run type-check 2>&1 | head -20   # First 20 TS errors
npm run lint -- --fix               # Auto-fix lint errors
```

### Find Symbol
```bash
# Find all uses of a symbol
grep -r "addTranscriptChunk" src/
```

### Database
```typescript
// See what's being sent to DB
// In .env.local: DATABASE_URL=...?log=query

// Reset database
npm run prisma:migrate reset
```

### Zustand DevTools
```typescript
// Debug state changes
const store = useSessionStore;
console.log(store.getState());  // See current state
```

---

## 📞 GETTING HELP

### If TypeScript Errors
- Check `src/types/index.ts` - All types are there
- Use `npm run type-check` to see all errors at once

### If Database Errors
- Check `prisma/schema.prisma` - Model definitions
- Use `npm run prisma:studio` - Visual DB explorer

### If Confused About Flow
- Read `AGENT_WORKFLOW.md` - Master blueprint
- Read `IMPLEMENTATION_STATUS.md` - Phase breakdown

### If Need to Extend
- Check existing patterns in the codebase
- Follow the same structure
- Use type safety throughout

---

**Remember**: Everything you need is already set up. Focus on building features!

**Next Session**: Start with Phase 7 - Audio & Transcription. Read NEXT_AGENT_HANDOFF.md first! 🚀
