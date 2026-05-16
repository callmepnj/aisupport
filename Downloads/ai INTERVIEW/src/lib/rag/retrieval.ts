import { cosineSimilarity, createLocalEmbedding } from '@/lib/embedding';
import type {
  MemoryItemRecord,
  RagPageRecord,
  RetrievedSource,
  RetrievalContextBundle,
  RetrievalSourceType,
  SavedAnswerRecord,
  TranscriptChunkRecord,
} from '@/types';

export interface RetrievalInputs {
  query: string;
  transcript?: TranscriptChunkRecord[];
  documentChunks?: RetrievedSource[];
  savedAnswers?: SavedAnswerRecord[];
  memoryItems?: MemoryItemRecord[];
  knowledgeGraph?: RetrievedSource[];
  ragPages?: RagPageRecord[];
  limit?: number;
  metadataFilters?: Partial<Pick<RagPageRecord['metadata'], 'domain' | 'intent' | 'product'>>;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function keywordScore(query: string, candidate: string): number {
  const queryTokens = new Set(tokenize(query));
  if (!queryTokens.size) {
    return 0;
  }

  const candidateTokens = tokenize(candidate);
  let matches = 0;
  for (const token of candidateTokens) {
    if (queryTokens.has(token)) {
      matches += 1;
    }
  }

  return matches / queryTokens.size;
}

function freshnessWeight(freshnessDate?: string): number {
  if (!freshnessDate) {
    return 0.95;
  }

  const days = (Date.now() - new Date(freshnessDate).getTime()) / (1000 * 60 * 60 * 24);
  if (days < 30) return 1;
  if (days < 180) return 0.98;
  if (days < 365) return 0.96;
  return 0.93;
}

function sourcePriorityWeight(sourceType: RetrievalSourceType): number {
  switch (sourceType) {
    case 'DOCUMENT':
      return 1.25;
    case 'TRANSCRIPT':
      return 1.2;
    case 'SAVED_ANSWER':
      return 1.12;
    case 'MEMORY':
      return 1.08;
    case 'KNOWLEDGE_GRAPH':
      return 1.04;
    case 'RAG_PAGE':
      return 1;
    default:
      return 0.9;
  }
}

function scoreCandidate(
  query: string,
  text: string,
  sourceType: RetrievalSourceType,
  freshnessDate?: string
): number {
  const queryEmbedding = createLocalEmbedding(query);
  const textEmbedding = createLocalEmbedding(text);
  const vector = cosineSimilarity(queryEmbedding.vector, textEmbedding.vector);
  const keyword = keywordScore(query, text);
  const freshness = freshnessWeight(freshnessDate);
  const base = vector * 0.55 + keyword * 0.45;

  return base * freshness * sourcePriorityWeight(sourceType);
}

function ragPageMatchesFilters(
  page: RagPageRecord,
  metadataFilters?: RetrievalInputs['metadataFilters']
): boolean {
  if (!metadataFilters) {
    return true;
  }

  return Object.entries(metadataFilters).every(([key, value]) => {
    if (!value) {
      return true;
    }
    return page.metadata[key as keyof RagPageRecord['metadata']] === value;
  });
}

export function hybridRetrieve(inputs: RetrievalInputs): RetrievalContextBundle {
  const start = Date.now();
  const query = inputs.query.trim();
  const limit = inputs.limit ?? 8;
  const candidates: RetrievedSource[] = [];

  for (const chunk of inputs.transcript ?? []) {
    candidates.push({
      id: chunk.id,
      sourceType: 'TRANSCRIPT',
      title: `Transcript ${chunk.speaker || 'speaker'}`,
      excerpt: chunk.text,
      relevanceScore: scoreCandidate(query, chunk.text, 'TRANSCRIPT'),
      timestampMs: chunk.startTimeMs,
    });
  }

  for (const chunk of inputs.documentChunks ?? []) {
    candidates.push({
      ...chunk,
      sourceType: 'DOCUMENT',
      relevanceScore: scoreCandidate(query, chunk.excerpt, 'DOCUMENT'),
    });
  }

  for (const answer of inputs.savedAnswers ?? []) {
    candidates.push({
      id: answer.id,
      sourceType: 'SAVED_ANSWER',
      title: answer.title,
      excerpt: `${answer.shortVersion} ${answer.mediumVersion}`,
      relevanceScore: scoreCandidate(
        query,
        `${answer.title} ${answer.keywords} ${answer.mediumVersion}`,
        'SAVED_ANSWER'
      ),
    });
  }

  for (const memory of inputs.memoryItems ?? []) {
    candidates.push({
      id: memory.id,
      sourceType: 'MEMORY',
      title: memory.category,
      excerpt: memory.content,
      relevanceScore: scoreCandidate(query, memory.content, 'MEMORY'),
    });
  }

  for (const entity of inputs.knowledgeGraph ?? []) {
    candidates.push({
      ...entity,
      sourceType: 'KNOWLEDGE_GRAPH',
      relevanceScore: scoreCandidate(query, `${entity.title} ${entity.excerpt}`, 'KNOWLEDGE_GRAPH'),
    });
  }

  for (const page of inputs.ragPages ?? []) {
    if (!ragPageMatchesFilters(page, inputs.metadataFilters)) {
      continue;
    }

    candidates.push({
      id: page.pageKey,
      sourceType: 'RAG_PAGE',
      title: page.title,
      excerpt: page.canonicalKnowledge,
      relevanceScore: scoreCandidate(query, page.keywordText, 'RAG_PAGE', page.metadata.freshnessDate),
      pageId: page.pageId,
      sourceFile: page.sourceFile,
      metadata: {
        domain: page.metadata.domain,
        intent: page.metadata.intent,
        tags: page.metadata.retrievalTags,
      },
    });
  }

  const items = candidates
    .filter((item) => item.relevanceScore > 0.1)
    .sort((left, right) => right.relevanceScore - left.relevanceScore)
    .slice(0, limit);

  return {
    query,
    items,
    latencyMs: Date.now() - start,
    vectorStatus: 'ready',
    keywordStatus: 'ready',
    rerankStatus: 'ready',
  };
}
