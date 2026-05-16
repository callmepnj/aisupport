import { generateBrainSuggestion } from '@/lib/brain/suggestion-engine';
import { hybridRetrieve } from '@/lib/rag/retrieval';
import type {
  BrainInput,
  BrainSuggestion,
  MemoryItemRecord,
  RagPageRecord,
  RetrievedSource,
  SavedAnswerRecord,
  TranscriptChunkRecord,
} from '@/types';

export interface SuggestionEngineInputs {
  query: string;
  transcriptWindow: TranscriptChunkRecord[];
  ragPages: RagPageRecord[];
  currentNotes?: string[];
  uploadedDocuments?: RetrievedSource[];
  savedAnswers?: SavedAnswerRecord[];
  memoryItems?: MemoryItemRecord[];
  knowledgeGraph?: RetrievedSource[];
}

export function generateLiveSuggestion(inputs: SuggestionEngineInputs): {
  suggestion: BrainSuggestion;
  retrievedContext: RetrievedSource[];
} {
  const retrieval = hybridRetrieve({
    query: inputs.query,
    transcript: inputs.transcriptWindow,
    documentChunks: inputs.uploadedDocuments,
    savedAnswers: inputs.savedAnswers,
    memoryItems: inputs.memoryItems,
    knowledgeGraph: inputs.knowledgeGraph,
    ragPages: inputs.ragPages,
    limit: 8,
  });

  const brainInput: BrainInput = {
    transcriptWindow: inputs.transcriptWindow,
    currentNotes: inputs.currentNotes ?? [],
    uploadedDocuments: inputs.uploadedDocuments ?? [],
    retrievedContext: retrieval.items,
    savedAnswers: inputs.savedAnswers ?? [],
    memoryItems: inputs.memoryItems ?? [],
    knowledgeGraph: [],
    conversationState: {},
  };

  return {
    suggestion: generateBrainSuggestion(brainInput).suggestion,
    retrievedContext: retrieval.items,
  };
}
