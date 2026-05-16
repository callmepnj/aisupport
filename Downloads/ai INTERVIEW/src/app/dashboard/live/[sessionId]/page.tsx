import { LiveSessionClient } from '@/components/live-session-client';

export default async function LiveSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <LiveSessionClient sessionId={sessionId} />;
}
