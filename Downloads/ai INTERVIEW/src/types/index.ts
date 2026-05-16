export type SessionStatus = 'IDLE' | 'PREPARING' | 'RECORDING' | 'PAUSED' | 'ENDED' | 'FAILED';

export type RetrievalSourceType =
  | 'TRANSCRIPT'
  | 'DOCUMENT'
  | 'RAG_PAGE'
  | 'SAVED_ANSWER'
  | 'MEMORY'
  | 'KNOWLEDGE_GRAPH'
  | 'GENERIC_FALLBACK';

export type SuggestionFeedbackOption =
  | 'USEFUL'
  | 'NOT_USEFUL'
  | 'TOO_LONG'
  | 'TOO_GENERIC'
  | 'WRONG_CONTEXT'
  | 'SAVE_ANSWER';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  userId: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  workspaceId: string;
  title?: string;
  description?: string;
  goal?: string;
  status: SessionStatus;
  durationSeconds?: number;
  startedAt?: string;
  endedAt?: string;
  fullTranscript: string;
  transcriptCount: number;
  suggestionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TranscriptChunkRecord {
  id: string;
  sessionId: string;
  text: string;
  normalizedText?: string;
  interim: boolean;
  speaker?: string;
  confidence?: number;
  startTimeMs?: number;
  endTimeMs?: number;
  lowConfidenceWarning?: boolean;
  injectionDetected?: boolean;
  createdAt: string;
}

export interface UploadedDocumentRecord {
  id: string;
  userId: string;
  workspaceId?: string;
  title: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  docType?: string;
  sourceType: 'USER_UPLOAD' | 'AURAMEET_RAG' | 'GENERATED' | 'EXTERNAL_NOTE';
  processingStatus: string;
  indexedPageCount: number;
  embeddingStatus: string;
  uploadedAt: string;
  updatedAt: string;
}

export interface DocumentChunkRecord {
  id: string;
  documentId: string;
  chunkIndex: number;
  title?: string;
  text: string;
  keywordText: string;
  sourcePageLabel?: string;
}

export interface RagSourceFileRecord {
  id: string;
  fileName: string;
  title: string;
  product: string;
  version?: string;
  sourcePath?: string;
  totalPages: number;
  ingestionStatus: string;
  embeddedCount: number;
  failedPageCount: number;
  duplicatePageCount: number;
  missingMetadataCount: number;
  processedAt?: string;
}

export interface RagPageMetadata {
  domain: string;
  intent: string;
  retrievalTags: string[];
  product: string;
  freshnessDate?: string;
  sourceType?: string;
  chunkPriority?: string;
}

export interface RagPageRecord {
  pageId: string;
  pageKey: string;
  pageOrder: number;
  title: string;
  sourceFile: string;
  metadata: RagPageMetadata;
  canonicalKnowledge: string;
  structuredFields: Record<string, unknown>;
  retrievalExamples: string[];
  guardrails: string[];
  keywordText: string;
  rawMarkdown: string;
}

export interface EmbeddingVector {
  provider: string;
  model: string;
  dimensions: number;
  vector: number[];
}

export interface RetrievedSource {
  id: string;
  sourceType: RetrievalSourceType;
  title: string;
  excerpt: string;
  relevanceScore: number;
  pageId?: string;
  sourceFile?: string;
  timestampMs?: number;
  metadata?: Record<string, unknown>;
}

export interface RetrievalContextBundle {
  query: string;
  items: RetrievedSource[];
  latencyMs: number;
  vectorStatus: 'ready' | 'skipped' | 'failed';
  keywordStatus: 'ready' | 'skipped' | 'failed';
  rerankStatus: 'ready' | 'skipped' | 'failed';
}

export interface KnowledgeGraphEntityRecord {
  id: string;
  entityType: string;
  name: string;
  canonicalName?: string;
  confidence: number;
  sourceJson?: Record<string, unknown>;
}

export interface MemoryItemRecord {
  id: string;
  userId: string;
  workspaceId?: string;
  content: string;
  category: string;
  importance: number;
  sourceJson?: Record<string, unknown>;
}

export interface SavedAnswerRecord {
  id: string;
  userId: string;
  workspaceId?: string;
  title: string;
  category: string;
  keywords: string;
  shortVersion: string;
  mediumVersion: string;
  detailedVersion: string;
  usageCount: number;
  sourceJson?: Record<string, unknown>;
}

export interface ActionItemRecord {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  owner?: string;
  priority: string;
  status: string;
  dueDate?: string;
  transcriptSource?: string;
  suggestedFollowUp?: string;
}

export interface MeetingSummaryRecord {
  id: string;
  sessionId: string;
  summary: string;
  keyMoments: string[];
  questionsAsked: string[];
  strongMoments: string[];
  weakMoments: string[];
  missedOpportunities: string[];
  decisions: string[];
  actionItems: string[];
  followUpEmail?: string;
  followUpWhatsapp?: string;
  followUpLinkedin?: string;
  confidenceTrend?: number[];
}

export interface BrainInput {
  transcriptWindow: TranscriptChunkRecord[];
  currentNotes: string[];
  uploadedDocuments: RetrievedSource[];
  retrievedContext: RetrievedSource[];
  savedAnswers: SavedAnswerRecord[];
  memoryItems: MemoryItemRecord[];
  knowledgeGraph: KnowledgeGraphEntityRecord[];
  conversationState: Record<string, unknown>;
}

export interface BrainSuggestion {
  currentMoment: string;
  suggestedDirection: string;
  talkingPoints: string[];
  examplePhrase: string;
  smartFollowUp: string;
  careful?: string;
  confidence: number;
}

export interface SuggestionQualityScoreRecord {
  relevance: number;
  grounding: number;
  clarity: number;
  conciseness: number;
  speakability: number;
  usefulness: number;
  safety: number;
  sourceAccuracy: number;
  confidenceCalibration: number;
  totalScore: number;
}

export interface PromptInjectionEvent {
  detected: boolean;
  reason?: string;
  sourceType?: 'transcript' | 'document';
  excerpt?: string;
  actionTaken?: string;
}

export interface RagIngestionPageResult {
  pageKey: string;
  pageId: string;
  title: string;
  embedded: boolean;
  missingMetadata: string[];
  keywordIndexed: boolean;
  vectorIndexed: boolean;
  error?: string;
}

export interface RagIngestionReport {
  totalFilesProcessed: number;
  totalPagesFound: number;
  totalChunksEmbedded: number;
  failedPages: string[];
  duplicatePageIds: string[];
  missingMetadata: Record<string, string[]>;
  embeddingStatus: 'ready' | 'partial' | 'failed';
  keywordIndexStatus: 'ready' | 'partial' | 'failed';
  vectorIndexStatus: 'ready' | 'partial' | 'failed';
  files: Array<{
    fileName: string;
    title: string;
    totalPages: number;
    processedPages: number;
  }>;
  pages: RagIngestionPageResult[];
}

export interface RagAccuracyTestCase {
  id: string;
  title: string;
  query: string;
  expectedPageKey: string;
  sourceFile: string;
}

export interface RagAccuracyTestResult {
  id: string;
  testCaseId: string;
  passed: boolean;
  score: number;
  expectedPageKey: string;
  retrievedPageKeys: string[];
  failureReason?: string;
  suggestedFix?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
