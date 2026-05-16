import fs from 'node:fs/promises';
import path from 'node:path';

import AdmZip from 'adm-zip';

import { getRagZipPath } from '@/lib/env';

const EXPECTED_FILES = [
  '01_AuraMeetAI_Product_Operations_RAG_120_Pages.md',
  '02_AuraMeetAI_Technical_Architecture_RAG_120_Pages.md',
  '03_AuraMeetAI_Brain_LLM_Suggestion_Engine_RAG_120_Pages.md',
];

async function readMarkdownIfPresent(baseDir: string, fileName: string): Promise<string | null> {
  const fullPath = path.join(baseDir, fileName);
  try {
    return await fs.readFile(fullPath, 'utf8');
  } catch {
    return null;
  }
}

async function loadFromWorkspace(): Promise<Array<{ fileName: string; content: string }>> {
  const workspaceRoot = /* turbopackIgnore: true */ process.cwd();
  const results = await Promise.all(
    EXPECTED_FILES.map(async (fileName) => {
      const direct = await readMarkdownIfPresent(workspaceRoot, fileName);
      if (direct) {
        return { fileName, content: direct };
      }

      const preview = await readMarkdownIfPresent(path.join(workspaceRoot, '.tmp_rag_preview'), fileName);
      if (preview) {
        return { fileName, content: preview };
      }

      return null;
    })
  );

  return results.filter((item): item is { fileName: string; content: string } => item !== null);
}

function loadFromZip(): Array<{ fileName: string; content: string }> {
  const workspaceRoot = /* turbopackIgnore: true */ process.cwd();
  const zipPath = path.isAbsolute(getRagZipPath())
    ? getRagZipPath()
    : path.join(workspaceRoot, getRagZipPath());

  const zip = new AdmZip(zipPath);

  return EXPECTED_FILES.map((fileName) => {
    const entry = zip.getEntry(fileName);
    if (!entry) {
      throw new Error(`Missing ${fileName} inside ${zipPath}`);
    }

    return {
      fileName,
      content: entry.getData().toString('utf8'),
    };
  });
}

export async function loadRagMarkdownSources(): Promise<Array<{ fileName: string; content: string }>> {
  const fromWorkspace = await loadFromWorkspace();
  if (fromWorkspace.length === EXPECTED_FILES.length) {
    return fromWorkspace;
  }

  return loadFromZip();
}
