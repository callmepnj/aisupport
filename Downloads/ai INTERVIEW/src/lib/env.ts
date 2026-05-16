const DEFAULT_RAG_ZIP = 'AuraMeetAI_3_File_RAG_Pack_360_Pages.zip';

export function getEnv(key: string, fallback = ''): string {
  return process.env[key]?.trim() || fallback;
}

export function hasEnv(key: string): boolean {
  return Boolean(process.env[key]?.trim());
}

export function getRagZipPath(): string {
  return getEnv('AURAMEET_RAG_ZIP_PATH', DEFAULT_RAG_ZIP);
}

export function getEmbeddingsProvider(): string {
  return getEnv('EMBEDDINGS_PROVIDER', 'local');
}

export function getEmbeddingsModel(): string {
  return getEnv('EMBEDDINGS_MODEL', 'local-hash-128');
}

export function getLlmProvider(): string {
  return getEnv('LLM_PROVIDER', 'local');
}

export function getLlmModel(): string {
  return getEnv('LLM_MODEL', 'aurameet-brain-local');
}
