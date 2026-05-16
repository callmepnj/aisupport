'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Mic, Pause, Play, Square, Wand2 } from 'lucide-react';

import { SourceViewer } from '@/components/source-viewer';
import { SuggestionCard } from '@/components/suggestion-card';
import { Button } from '@/components/ui/button';
import { demoActionItems, demoDocuments } from '@/lib/demo-data';
import { AudioService } from '@/services/audio-service';
import { transcribeAudioChunk } from '@/services/transcription-service';
import type { BrainSuggestion, RetrievedSource, TranscriptChunkRecord } from '@/types';

interface SuggestionApiResponse {
  success: boolean;
  data?: {
    suggestion: BrainSuggestion;
  };
  error?: string;
}

interface RagSearchApiResponse {
  success: boolean;
  data?: {
    items: RetrievedSource[];
  };
  error?: string;
}

type SessionPhase = 'idle' | 'starting' | 'recording' | 'paused' | 'ended' | 'error';

export function LiveSessionClient({ sessionId }: { sessionId: string }) {
  const [phase, setPhase] = useState<SessionPhase>('idle');
  const [transcript, setTranscript] = useState<TranscriptChunkRecord[]>([]);
  const [suggestion, setSuggestion] = useState<BrainSuggestion | null>(null);
  const [sources, setSources] = useState<RetrievedSource[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const audioServiceRef = useRef<AudioService | null>(null);
  const lastTranscriptTextRef = useRef('');

  useEffect(() => {
    if (phase !== 'recording') {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);

  const lowConfidenceCount = useMemo(
    () => transcript.filter((chunk) => chunk.lowConfidenceWarning).length,
    [transcript]
  );

  async function refreshSuggestion(nextTranscript: TranscriptChunkRecord[]) {
    const latestWindow = nextTranscript.slice(-4);
    const query = latestWindow.map((chunk) => chunk.text).join(' ').trim();

    if (!query) {
      return;
    }

    setIsGenerating(true);

    try {
      const ragResponse = await fetch('/api/rag/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });
      const ragData = (await ragResponse.json()) as RagSearchApiResponse;
      const retrievedContext = ragData.data?.items ?? [];

      const suggestionResponse = await fetch('/api/suggestions/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcriptWindow: latestWindow,
          currentNotes: [],
          uploadedDocuments: demoDocuments.map((document) => ({
            id: document.id,
            sourceType: 'DOCUMENT',
            title: document.title,
            excerpt: `${document.title} ${document.docType ?? ''}`,
            relevanceScore: 0.75,
          })),
          retrievedContext,
          savedAnswers: [],
          memoryItems: [],
          knowledgeGraph: [],
          conversationState: {
            sessionId,
          },
        }),
      });
      const suggestionData = (await suggestionResponse.json()) as SuggestionApiResponse;

      if (!suggestionResponse.ok || !suggestionData.data) {
        throw new Error(suggestionData.error || 'Failed to generate a suggestion.');
      }

      setSuggestion(suggestionData.data.suggestion);
      setSources(retrievedContext);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Failed to update suggestion.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function processAudioChunk(audioChunk: Blob) {
    try {
      const chunk = await transcribeAudioChunk(audioChunk);
      const nextChunk: TranscriptChunkRecord = {
        ...chunk,
        id: `${sessionId}-${Date.now()}`,
        sessionId,
      };

      if (nextChunk.text === lastTranscriptTextRef.current) {
        return;
      }

      lastTranscriptTextRef.current = nextChunk.text;

      setTranscript((current) => {
        const nextTranscript = [...current, nextChunk];
        void refreshSuggestion(nextTranscript);
        return nextTranscript;
      });
    } catch (chunkError) {
      setError(chunkError instanceof Error ? chunkError.message : 'Transcription failed.');
      setPhase('error');
    }
  }

  async function startSession() {
    setError(null);
    setPhase('starting');

    try {
      const audioService = new AudioService({
        onChunk: (chunk) => {
          void processAudioChunk(chunk);
        },
      });

      audioServiceRef.current = audioService;
      await audioService.start();
      setPhase('recording');
    } catch (startError) {
      setError(
        startError instanceof Error
          ? startError.message
          : 'Microphone permission failed or the browser blocked recording.'
      );
      setPhase('error');
    }
  }

  function pauseSession() {
    audioServiceRef.current?.pause();
    setPhase('paused');
  }

  function resumeSession() {
    audioServiceRef.current?.resume();
    setPhase('recording');
  }

  function endSession() {
    audioServiceRef.current?.stop();
    audioServiceRef.current = null;
    setPhase('ended');
  }

  async function simulateChunk() {
    await processAudioChunk(new Blob(['mock-audio']));
    if (phase === 'idle') {
      setPhase('recording');
    }
  }

  return (
    <div className="container-base py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Live Session</p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground">Session {sessionId}</h1>
        </div>
        <div className="rounded-full border border-border bg-background px-4 py-2 text-sm text-muted-foreground">
          {phase === 'recording' ? 'Mic live' : phase} • AI {isGenerating ? 'thinking' : 'ready'}
        </div>
      </div>

      {error ? (
        <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.15fr_0.95fr]">
        <section className="rounded-[28px] border border-border bg-background p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Transcript</h2>
            <span className="text-xs text-muted-foreground">
              {transcript.length} chunks • {lowConfidenceCount} low-confidence
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {transcript.length === 0 ? (
              <div className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
                Start the session or simulate a chunk to populate the transcript.
              </div>
            ) : null}

            {transcript.map((chunk) => (
              <div key={chunk.id} className="rounded-2xl bg-muted p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{chunk.speaker}</p>
                  <p className="text-xs text-muted-foreground">
                    {chunk.confidence ? `${Math.round(chunk.confidence * 100)}%` : ''}
                  </p>
                </div>
                <p className="mt-2 text-sm leading-6 text-foreground">{chunk.text}</p>
                {chunk.lowConfidenceWarning ? (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                    Low-confidence transcript. Clarify before answering.
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          {suggestion ? (
            <SuggestionCard suggestion={suggestion} />
          ) : (
            <div className="rounded-[28px] border border-border bg-background p-6 text-sm text-muted-foreground shadow-sm">
              AuraMeet AI will show a grounded suggestion after the first transcript chunk arrives.
            </div>
          )}

          <div className="rounded-[28px] border border-border bg-background p-4 shadow-sm">
            <div className="flex flex-wrap gap-2">
              {phase === 'idle' || phase === 'ended' || phase === 'error' ? (
                <Button onClick={startSession}>
                  <Mic className="mr-2 h-4 w-4" />
                  Start Mic Session
                </Button>
              ) : null}

              {phase === 'recording' ? (
                <Button variant="outline" onClick={pauseSession}>
                  <Pause className="mr-2 h-4 w-4" />
                  Pause
                </Button>
              ) : null}

              {phase === 'paused' ? (
                <Button variant="outline" onClick={resumeSession}>
                  <Play className="mr-2 h-4 w-4" />
                  Resume
                </Button>
              ) : null}

              {phase === 'recording' || phase === 'paused' ? (
                <Button variant="outline" onClick={endSession}>
                  <Square className="mr-2 h-4 w-4" />
                  End Session
                </Button>
              ) : null}

              <Button variant="secondary" onClick={simulateChunk}>
                <Wand2 className="mr-2 h-4 w-4" />
                Simulate Chunk
              </Button>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-[28px] border border-border bg-background p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Relevant Sources</h2>
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
            </div>
            <div className="mt-4">
              {sources.length > 0 ? (
                <SourceViewer sources={sources} />
              ) : (
                <div className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
                  Source viewer stays collapsed until AuraMeet retrieves supporting context.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-border bg-background p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">Action Items</h2>
            <div className="mt-4 space-y-3">
              {demoActionItems.map((item) => (
                <div key={item.id} className="rounded-2xl bg-muted p-4">
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-2 text-sm text-muted-foreground">Owner: {item.owner}</p>
                  <p className="text-sm text-muted-foreground">Priority: {item.priority}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="mt-6 rounded-[28px] border border-border bg-background p-4 shadow-sm">
        <div className="grid gap-4 text-sm text-muted-foreground md:grid-cols-5">
          <div>Mic status: {phase === 'recording' ? 'active' : phase}</div>
          <div>Timer: {Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, '0')}</div>
          <div>AI status: {isGenerating ? 'generating' : 'ready'}</div>
          <div>Transcript status: {transcript.length > 0 ? 'updating' : 'waiting'}</div>
          <div>ASR mode: mock provider</div>
        </div>
      </div>
    </div>
  );
}
