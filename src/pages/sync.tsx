import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SyncSuggestion {
  sourceEventId: string;
  sourceTitle: string;
  sourceProvider: string;
  sourceStart: string;
  sourceEnd: string;
  missingInConnections: Array<{
    connectionId: string;
    provider: string;
    accountEmail: string;
  }>;
}

const PROVIDER_NAMES: Record<string, string> = {
  google: 'Google',
  microsoft: 'Outlook',
  yahoo: 'Yahoo',
  icloud: 'iCloud',
};

export default function SyncPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [suggestions, setSuggestions] = useState<SyncSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<{ completed: number; failed: number } | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  useEffect(() => {
    if (session) loadSuggestions();
  }, [session]);

  async function loadSuggestions() {
    setLoading(true);
    try {
      const res = await fetch('/api/sync/suggestions');
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } finally {
      setLoading(false);
    }
  }

  async function syncAll() {
    setSyncing(true);
    setResult(null);
    try {
      const res = await fetch('/api/sync/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'all' }),
      });
      const data = await res.json();
      setResult({ completed: data.completed, failed: data.failed });
      await loadSuggestions();
    } finally {
      setSyncing(false);
    }
  }

  async function syncOne(eventId: string) {
    setSyncing(true);
    try {
      await fetch('/api/sync/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'selected', eventIds: [eventId] }),
      });
      await loadSuggestions();
    } finally {
      setSyncing(false);
    }
  }

  if (!session) return null;

  return (
    <AppShell title="Sync Inbox">
      <div className="max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">
              Events that exist in one calendar but don&apos;t block time in your other calendars.
            </p>
          </div>
          {suggestions.length > 0 && (
            <Button onClick={syncAll} disabled={syncing} size="lg" className="animate-pulse-glow">
              {syncing ? '⟳ Creating blocks...' : `🔄 Sync All Safely (${suggestions.length})`}
            </Button>
          )}
        </div>

        {/* Success result */}
        {result && (
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-lg">✓</div>
              <div>
                <p className="font-medium text-primary">Sync complete</p>
                <p className="text-sm text-muted-foreground">
                  {result.completed} mirror busy blocks created across your calendars
                  {result.failed > 0 && <span className="text-destructive"> · {result.failed} failed</span>}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-3xl mb-3 animate-pulse">🔍</div>
            <p>Analyzing calendar gaps...</p>
          </div>
        ) : suggestions.length === 0 ? (
          <Card className="border-primary/20">
            <CardContent className="py-16 text-center">
              <div className="text-4xl mb-3">✅</div>
              <p className="text-xl font-semibold mb-1">All calendars are in sync</p>
              <p className="text-muted-foreground">
                Every event is properly blocking time across all your connected calendars.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3 stagger-children">
            {suggestions.map(suggestion => (
              <Card key={suggestion.sourceEventId} className="border-amber-500/10 hover:border-amber-500/30 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Provider dot */}
                    <div className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 bg-${suggestion.sourceProvider}`} style={{ backgroundColor: providerColor(suggestion.sourceProvider) }} />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{suggestion.sourceTitle}</span>
                        <Badge variant="outline" className="text-[10px]">{PROVIDER_NAMES[suggestion.sourceProvider]}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        {formatEventTime(suggestion.sourceStart, suggestion.sourceEnd)}
                      </p>

                      {/* Missing in */}
                      <div className="flex flex-wrap gap-1.5">
                        {suggestion.missingInConnections.map(conn => (
                          <span key={conn.connectionId} className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: providerColor(conn.provider) }} />
                            Not blocking {PROVIDER_NAMES[conn.provider]}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action */}
                    <Button size="sm" variant="outline" onClick={() => syncOne(suggestion.sourceEventId)} disabled={syncing} className="flex-shrink-0">
                      Sync
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Explanation */}
        <Card className="bg-accent/30">
          <CardContent className="p-4 flex items-start gap-3">
            <span className="text-lg">🔒</span>
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground mb-0.5">Privacy-safe sync</p>
              <p>Mirror blocks show only &quot;Busy — Synced by CalendarMesh&quot;. No event titles, attendees, or details are shared between providers.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function providerColor(provider: string): string {
  const colors: Record<string, string> = {
    google: '#EA4335',
    microsoft: '#0078D4',
    yahoo: '#6001D2',
    icloud: '#A2AAAD',
  };
  return colors[provider] || '#6B7280';
}

function formatEventTime(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  const day = s.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const startTime = s.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const endTime = e.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day} · ${startTime} – ${endTime}`;
}
