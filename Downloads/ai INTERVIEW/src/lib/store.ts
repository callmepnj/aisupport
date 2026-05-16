import { create } from 'zustand';

import type {
  ActionItemRecord,
  BrainSuggestion,
  MeetingSummaryRecord,
  RagAccuracyTestResult,
  RagIngestionReport,
  RetrievedSource,
  SessionRecord,
  SuggestionFeedbackOption,
  TranscriptChunkRecord,
  UploadedDocumentRecord,
} from '@/types';

interface LiveSessionState {
  currentSession: SessionRecord | null;
  transcript: TranscriptChunkRecord[];
  currentSuggestion: BrainSuggestion | null;
  suggestionHistory: Array<{
    id: string;
    suggestion: BrainSuggestion;
    feedback?: SuggestionFeedbackOption;
    sources: RetrievedSource[];
    createdAt: string;
  }>;
  notes: string[];
  actionItems: ActionItemRecord[];
  importantPhrases: string[];
  sourceViewerOpen: boolean;
  setCurrentSession: (session: SessionRecord | null) => void;
  setTranscript: (chunks: TranscriptChunkRecord[]) => void;
  addTranscriptChunk: (chunk: TranscriptChunkRecord) => void;
  setCurrentSuggestion: (suggestion: BrainSuggestion | null, sources?: RetrievedSource[]) => void;
  setSuggestionFeedback: (suggestionId: string, feedback: SuggestionFeedbackOption) => void;
  toggleSourceViewer: () => void;
  setNotes: (notes: string[]) => void;
  setActionItems: (items: ActionItemRecord[]) => void;
  resetLiveSession: () => void;
}

interface ProductState {
  documents: UploadedDocumentRecord[];
  meetingSummary: MeetingSummaryRecord | null;
  ragReport: RagIngestionReport | null;
  ragAccuracyResults: RagAccuracyTestResult[];
  setDocuments: (documents: UploadedDocumentRecord[]) => void;
  setMeetingSummary: (summary: MeetingSummaryRecord | null) => void;
  setRagReport: (report: RagIngestionReport | null) => void;
  setRagAccuracyResults: (results: RagAccuracyTestResult[]) => void;
}

interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
}

export const useLiveSessionStore = create<LiveSessionState>((set) => ({
  currentSession: null,
  transcript: [],
  currentSuggestion: null,
  suggestionHistory: [],
  notes: [],
  actionItems: [],
  importantPhrases: [],
  sourceViewerOpen: false,
  setCurrentSession: (session) => set({ currentSession: session }),
  setTranscript: (transcript) => set({ transcript }),
  addTranscriptChunk: (chunk) =>
    set((state) => ({
      transcript: [...state.transcript, chunk],
    })),
  setCurrentSuggestion: (suggestion, sources = []) =>
    set((state) => ({
      currentSuggestion: suggestion,
      suggestionHistory: suggestion
        ? [
            ...state.suggestionHistory,
            {
              id: `${Date.now()}`,
              suggestion,
              sources,
              createdAt: new Date().toISOString(),
            },
          ]
        : state.suggestionHistory,
    })),
  setSuggestionFeedback: (suggestionId, feedback) =>
    set((state) => ({
      suggestionHistory: state.suggestionHistory.map((item) =>
        item.id === suggestionId ? { ...item, feedback } : item
      ),
    })),
  toggleSourceViewer: () => set((state) => ({ sourceViewerOpen: !state.sourceViewerOpen })),
  setNotes: (notes) => set({ notes }),
  setActionItems: (actionItems) => set({ actionItems }),
  resetLiveSession: () =>
    set({
      currentSession: null,
      transcript: [],
      currentSuggestion: null,
      suggestionHistory: [],
      notes: [],
      actionItems: [],
      importantPhrases: [],
      sourceViewerOpen: false,
    }),
}));

export const useProductStore = create<ProductState>((set) => ({
  documents: [],
  meetingSummary: null,
  ragReport: null,
  ragAccuracyResults: [],
  setDocuments: (documents) => set({ documents }),
  setMeetingSummary: (meetingSummary) => set({ meetingSummary }),
  setRagReport: (ragReport) => set({ ragReport }),
  setRagAccuracyResults: (ragAccuracyResults) => set({ ragAccuracyResults }),
}));

export const useUIStore = create<UIState>((set) => ({
  theme: 'light',
  sidebarOpen: true,
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    })),
  toggleSidebar: () =>
    set((state) => ({
      sidebarOpen: !state.sidebarOpen,
    })),
}));
