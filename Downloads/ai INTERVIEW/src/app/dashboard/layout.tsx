import Link from 'next/link';
import { BrainCircuit, FileArchive, FileSearch, Mic, NotebookPen, Settings, Sparkles, Target, Workflow } from 'lucide-react';

import { DASHBOARD_ROUTES } from '@/lib/constants';
import { Button } from '@/components/ui/button';

const navItems = [
  ['Dashboard', DASHBOARD_ROUTES.home, Sparkles],
  ['Live Session', DASHBOARD_ROUTES.live, Mic],
  ['Before-Call Prep', DASHBOARD_ROUTES.prep, Target],
  ['Documents', DASHBOARD_ROUTES.documents, FileArchive],
  ['Saved Answers', DASHBOARD_ROUTES.answers, NotebookPen],
  ['Reports', DASHBOARD_ROUTES.reports, FileSearch],
  ['Task Board', DASHBOARD_ROUTES.taskBoard, Workflow],
  ['RAG Accuracy', DASHBOARD_ROUTES.rag, BrainCircuit],
  ['Settings', DASHBOARD_ROUTES.settings, Settings],
] as const;

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-muted/40">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="container-base flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-foreground text-background">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">AuraMeet AI</p>
              <p className="text-xs text-muted-foreground">One universal assistant</p>
            </div>
          </div>
          <Link href={DASHBOARD_ROUTES.live}>
            <Button>Start Live Session</Button>
          </Link>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden min-h-[calc(100vh-64px)] w-72 border-r border-border bg-background md:block">
          <nav className="space-y-2 p-6">
            {navItems.map(([label, href, Icon]) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="min-h-[calc(100vh-64px)] flex-1">{children}</main>
      </div>
    </div>
  );
}
