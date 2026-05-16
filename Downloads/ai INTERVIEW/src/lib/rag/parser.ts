import path from 'node:path';

import type { RagPageRecord, RagSourceFileRecord } from '@/types';

interface ParsedFrontMatter {
  title: string;
  product: string;
  version?: string;
  created?: string;
  ragPages?: number;
  metadata: Record<string, string>;
}

export interface ParsedRagFile {
  source: RagSourceFileRecord;
  pages: RagPageRecord[];
}

function parseFrontMatter(markdown: string, fileName: string): ParsedFrontMatter {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const lines = match?.[1].split(/\r?\n/) ?? [];
  const metadata: Record<string, string> = {};

  for (const line of lines) {
    const entry = line.match(/^([a-zA-Z_]+):\s*"?(.+?)"?$/);
    if (entry) {
      metadata[entry[1]] = entry[2];
    }
  }

  return {
    title: metadata.title || fileName,
    product: metadata.product || 'AuraMeet AI',
    version: metadata.version,
    created: metadata.created,
    ragPages: metadata.rag_pages ? Number(metadata.rag_pages) : undefined,
    metadata,
  };
}

function splitPages(markdown: string): string[] {
  const matches = [...markdown.matchAll(/^## RAG-PAGE-\d+:[\s\S]*?(?=^## RAG-PAGE-\d+:|$)/gm)];
  return matches.map((match) => match[0].trim());
}

function extractSection(page: string, heading: string): string {
  const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `### ${escapedHeading}\\r?\\n([\\s\\S]*?)(?=\\r?\\n### |\\r?\\n---\\r?\\n|$)`,
    'm'
  );
  return page.match(pattern)?.[1].trim() ?? '';
}

function parseMetadataBlock(block: string): Record<string, string | string[]> {
  const metadata: Record<string, string | string[]> = {};

  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.trim();
    const entry = line.match(/^- ([a-zA-Z_]+):\s*(.+)$/);
    if (!entry) {
      continue;
    }

    const key = entry[1];
    const value = entry[2];
    metadata[key] = key === 'retrieval_tags' ? value.split(',').map((item) => item.trim()) : value;
  }

  return metadata;
}

function parseListBlock(block: string): string[] {
  return block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.replace(/^- /, '').trim());
}

function parseStructuredFields(block: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = block.split(/\r?\n/);
  let currentKey = '';

  for (const rawLine of lines) {
    const line = rawLine.replace(/\t/g, '  ');
    const topLevel = line.match(/^- ([a-zA-Z0-9_]+):\s*(.*)$/);
    const nestedItem = line.match(/^  - (.+)$/);

    if (topLevel) {
      currentKey = topLevel[1];
      const value = topLevel[2].trim();
      result[currentKey] = value ? value : [];
      continue;
    }

    if (nestedItem && currentKey) {
      const existing = result[currentKey];
      if (Array.isArray(existing)) {
        existing.push(nestedItem[1].trim());
      } else {
        result[currentKey] = [nestedItem[1].trim()];
      }
    }
  }

  return result;
}

function buildKeywordText(
  title: string,
  metadata: Record<string, string | string[]>,
  canonicalKnowledge: string,
  retrievalExamples: string[]
): string {
  const tags = Array.isArray(metadata.retrieval_tags) ? metadata.retrieval_tags.join(' ') : '';
  return [title, metadata.intent, metadata.domain, tags, canonicalKnowledge, retrievalExamples.join(' ')]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function parseRagMarkdownFile(fileName: string, markdown: string): ParsedRagFile {
  const frontMatter = parseFrontMatter(markdown, fileName);
  const pages = splitPages(markdown).map((page, index) => {
    const heading = page.match(/^## (RAG-PAGE-\d+):\s*(.+)$/m);
    if (!heading) {
      throw new Error(`Failed to parse RAG page heading in ${fileName}`);
    }

    const pageId = heading[1];
    const title = heading[2].trim();
    const metadata = parseMetadataBlock(extractSection(page, 'Metadata'));
    const canonicalKnowledge = extractSection(page, 'Canonical Knowledge');
    const structuredFields = parseStructuredFields(extractSection(page, 'Structured Fields'));
    const retrievalExamples = parseListBlock(extractSection(page, 'Retrieval Examples'));
    const primaryGuardrails = parseListBlock(extractSection(page, 'Guardrails / Do Not Retrieve For'));
    const fallbackGuardrails = parseListBlock(extractSection(page, 'Guardrails'));
    const guardrails = primaryGuardrails.length > 0 ? primaryGuardrails : fallbackGuardrails;

    const pageKey = `${path.parse(fileName).name}:${pageId}`;

    return {
      pageId,
      pageKey,
      pageOrder: index + 1,
      title,
      sourceFile: fileName,
      metadata: {
        domain: String(metadata.domain || frontMatter.product),
        intent: String(metadata.intent || 'general'),
        retrievalTags: Array.isArray(metadata.retrieval_tags) ? metadata.retrieval_tags : [],
        product: String(metadata.product || frontMatter.product),
        freshnessDate: typeof metadata.freshness_date === 'string' ? metadata.freshness_date : undefined,
        sourceType: typeof metadata.source_type === 'string' ? metadata.source_type : undefined,
        chunkPriority: typeof metadata.chunk_priority === 'string' ? metadata.chunk_priority : undefined,
      },
      canonicalKnowledge,
      structuredFields,
      retrievalExamples,
      guardrails,
      keywordText: buildKeywordText(title, metadata, canonicalKnowledge, retrievalExamples),
      rawMarkdown: page,
    } satisfies RagPageRecord;
  });

  return {
    source: {
      id: path.parse(fileName).name,
      fileName,
      title: frontMatter.title,
      product: frontMatter.product,
      version: frontMatter.version,
      sourcePath: fileName,
      totalPages: pages.length,
      ingestionStatus: 'parsed',
      embeddedCount: 0,
      failedPageCount: 0,
      duplicatePageCount: 0,
      missingMetadataCount: 0,
      processedAt: new Date().toISOString(),
    },
    pages,
  };
}
