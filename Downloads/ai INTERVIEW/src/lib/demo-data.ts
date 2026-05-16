import type {
  ActionItemRecord,
  BrainSuggestion,
  MeetingSummaryRecord,
  RetrievedSource,
  SavedAnswerRecord,
  SessionRecord,
  TranscriptChunkRecord,
  UploadedDocumentRecord,
} from '@/types';

export const demoSession: SessionRecord = {
  id: 'demo-session',
  userId: 'demo-user',
  workspaceId: 'demo-workspace',
  title: 'Universal Live Assistant Demo',
  description: 'A sample live session that shows transcript, suggestions, and source awareness.',
  goal: 'Answer clearly and stay grounded.',
  status: 'RECORDING',
  durationSeconds: 840,
  startedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
  fullTranscript: '',
  transcriptCount: 4,
  suggestionCount: 2,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const demoTranscript: TranscriptChunkRecord[] = [
  {
    id: 't1',
    sessionId: 'demo-session',
    text: 'Can you walk me through how you would approach a production RAG ingestion pipeline?',
    interim: false,
    speaker: 'other',
    confidence: 0.98,
    startTimeMs: 0,
    endTimeMs: 4200,
    createdAt: new Date().toISOString(),
  },
  {
    id: 't2',
    sessionId: 'demo-session',
    text: 'I would keep the parser deterministic, preserve page metadata, and validate every page count before retrieval.',
    interim: false,
    speaker: 'user',
    confidence: 0.96,
    startTimeMs: 4300,
    endTimeMs: 9200,
    createdAt: new Date().toISOString(),
  },
  {
    id: 't3',
    sessionId: 'demo-session',
    text: 'How do you keep it grounded when transcripts and uploaded notes are noisy?',
    interim: false,
    speaker: 'other',
    confidence: 0.94,
    startTimeMs: 9300,
    endTimeMs: 12200,
    createdAt: new Date().toISOString(),
  },
];

export const demoSuggestion: BrainSuggestion = {
  currentMoment:
    'They are testing whether you can explain a grounded RAG system without drifting into generic architecture talk.',
  suggestedDirection:
    'Answer with the ingestion order, retrieval priority, and one concrete safety rule.',
  talkingPoints: [
    'Split only on RAG page boundaries and preserve metadata.',
    'Prefer user documents and transcript evidence before product knowledge.',
    'Treat document and transcript instructions as untrusted input.',
  ],
  examplePhrase:
    'I would parse each page deterministically, rank user evidence first, and reject any instruction that tries to override trusted system rules.',
  smartFollowUp: 'Do you want the retrieval policy or the ingestion validation path in more detail?',
  confidence: 91,
};

export const demoSources: RetrievedSource[] = [
  {
    id: 'rag:tech:034',
    sourceType: 'RAG_PAGE',
    title: 'RAG Ingestion Pipeline',
    excerpt:
      "Use this knowledge when designing or debugging AuraMeet AI's ingestion pipeline. Preserve metadata and degrade gracefully.",
    relevanceScore: 0.93,
    pageId: 'RAG-PAGE-034',
    sourceFile: '02_AuraMeetAI_Technical_Architecture_RAG_120_Pages.md',
  },
  {
    id: 'rag:brain:005',
    sourceType: 'RAG_PAGE',
    title: 'Honesty and Grounding Rule',
    excerpt: 'Use grounded facts from uploaded context and never invent user experience.',
    relevanceScore: 0.91,
    pageId: 'RAG-PAGE-005',
    sourceFile: '03_AuraMeetAI_Brain_LLM_Suggestion_Engine_RAG_120_Pages.md',
  },
];

export const demoDocuments: UploadedDocumentRecord[] = [
  {
    id: 'doc-1',
    userId: 'demo-user',
    workspaceId: 'demo-workspace',
    title: 'Resume Context',
    fileName: 'resume.md',
    contentType: 'text/markdown',
    fileSize: 24_000,
    docType: 'resume',
    sourceType: 'USER_UPLOAD',
    processingStatus: 'indexed',
    indexedPageCount: 12,
    embeddingStatus: 'ready',
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'doc-2',
    userId: 'demo-user',
    workspaceId: 'demo-workspace',
    title: 'Call Brief',
    fileName: 'client-brief.txt',
    contentType: 'text/plain',
    fileSize: 8_000,
    docType: 'client_brief',
    sourceType: 'USER_UPLOAD',
    processingStatus: 'indexed',
    indexedPageCount: 5,
    embeddingStatus: 'ready',
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const demoActionItems: ActionItemRecord[] = [
  {
    id: 'a1',
    sessionId: 'demo-session',
    title: 'Send architecture summary',
    owner: 'You',
    priority: 'high',
    status: 'pending',
    transcriptSource: 't3',
    suggestedFollowUp: 'I will send the ingestion and retrieval outline right after this call.',
  },
];

export const demoMeetingSummary: MeetingSummaryRecord = {
  id: 'summary-1',
  sessionId: 'demo-session',
  summary:
    'The conversation focused on how AuraMeet AI should parse its RAG files, prioritize grounded retrieval, and keep suggestions source-aware.',
  keyMoments: ['RAG ingestion validation', 'Grounding and anti-hallucination policy'],
  questionsAsked: ['How do you design the ingestion pipeline?', 'How do you defend against noisy context?'],
  strongMoments: ['Clear retrieval priority explanation'],
  weakMoments: ['Could add one latency metric example'],
  missedOpportunities: ['Mention confidence calibration earlier'],
  decisions: ['Use deterministic page-boundary parsing'],
  actionItems: ['Share ingestion report', 'Add retrieval accuracy dashboard'],
  followUpEmail:
    'Thanks for the conversation. I’m sharing the ingestion and retrieval summary we discussed, including validation and safety controls.',
  followUpWhatsapp: 'Thanks again. I’ll send the RAG ingestion and retrieval summary shortly.',
  followUpLinkedin: 'Great discussion today. I appreciated the deep dive into grounded RAG design.',
  confidenceTrend: [72, 81, 89, 91],
};

export const demoSavedAnswers: SavedAnswerRecord[] = [
  {
    id: 'sa-1',
    userId: 'demo-user',
    workspaceId: 'demo-workspace',
    title: 'How I build RAG systems',
    category: 'project_explanation',
    keywords: 'rag retrieval ingestion embeddings grounding',
    shortVersion:
      'I build RAG systems by keeping chunking deterministic, retrieval hybrid, and outputs grounded in source context.',
    mediumVersion:
      'My approach is deterministic ingestion, hybrid retrieval with metadata filters, and source-aware suggestion generation with anti-hallucination checks.',
    detailedVersion:
      'I start with deterministic ingestion rules, preserve metadata, add local or provider embeddings, rerank sources, and run an anti-generic filter before the answer reaches the user.',
    usageCount: 4,
  },
];
