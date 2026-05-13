import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Connection {
  id: string;
  provider: string;
  status: string;
  accountEmail: string;
  lastSyncAt: string | null;
  lastError: string | null;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [pendingSuggestions, setPendingSuggestions] = useState(0);
  const [aiCount, setAiCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  useEffect(() => {
    if (session) loadAll();
  }, [session]);

  async function loadAll() {
    try {
      const [connRes, sugRes, aiRes] = await Promise.all([
        fetch('/api/connections'),
        fetch('/api/sync/suggestions'),
        fetch('/api/ai/recommend'),
      ]);
      const connData = await connRes.json();
      const sugData = sugRes.ok ? await sugRes.json() : { suggestions: [] };
      const aiData = aiRes.ok ? await aiRes.json() : { recommendations: [] };

      setConnections(connData.connections || []);
      setPendingSuggestions(sugData.suggestions?.length || 0);
      setAiCount(aiData.recommendations?.filter((r: { status: string }) => r.status === 'suggested')?.length || 0);
    } catch { /* graceful */ }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      await fetch('/api/sync/fetch', { method: 'POST' });
      setLastSync(new Date().toLocaleTimeString());
      await loadAll();
    } finally {
      setSyncing(false);
    }
  }

  if (status === 'loading' || !session) return null;

  const connected = connections.filter(c => c.status === 'connected');
  const errors = connections.filter(c => c.status === 'error');

  return (
    <AppShell title="Dashboard">
      <div className="max-w-6xl space-y-8">
        {/* Fix my week banner — Claude Design style */}
        <div className="relative overflow-hidden rounded-[14px] p-6 text-white"
          style={{
            background: 'linear-gradient(135deg, oklch(0.20 0.05 265), oklch(0.13 0.02 270))',
            boxShadow: 'var(--shadow-md)',
          }}>
          {/* Mesh aurora background */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(60% 100% at 100% 0%, oklch(0.52 0.16 270 / 0.35) 0%, transparent 60%), radial-gradient(50% 80% at 0% 100%, oklch(0.65 0.12 200 / 0.18) 0%, transparent 60%)',
            }} />
          <div className="relative z-10 flex items-center gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] opacity-75 px-2 py-1 border border-white/[0.18] rounded-full mb-3 uppercase tracking-wider">
                <span style={{ color: 'oklch(0.85 0.10 265)' }}>✦</span>
                <span>This week</span>
              </div>
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] leading-tight mb-1.5"
                style={{ fontFamily: 'var(--font-display, inherit)' }}>
                CalendarMesh can resolve{' '}
                <span style={{ color: 'oklch(0.88 0.08 200)' }}>
                  {pendingSuggestions > 0 ? `${pendingSuggestions} gaps` : 'all gaps'}
                </span>
                {pendingSuggestions > 0 ? ' in seconds.' : ' — you\'re protected.'}
              </h2>
              <p className="text-[13px] opacity-70 max-w-[540px] leading-relaxed">
                {pendingSuggestions > 0
                  ? `Create mirror busy blocks across providers, resolve conflicts, and place protected life blocks — fitness, deep work, sleep, family.`
                  : `All calendars synced. ${connected.length} providers connected. ${lastSync ? `Last sync: ${lastSync}` : ''}`}
              </p>
            </div>
            <div className="flex gap-3">
              {pendingSuggestions > 0 && (
                <Link href="/sync">
                  <Button size="lg" className="bg-white text-[#0A0C10] border-none shadow-lg hover:bg-white/90 font-semibold">
                    Fix my week →
                  </Button>
                </Link>
              )}
              <Button size="lg" onClick={handleSync} disabled={syncing} variant="outline" className="border-white/20 text-white hover:bg-white/10">
                {syncing ? '⟳ Syncing...' : '🔄 Sync now'}
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-children">
          <MetricCard
            icon="🔗"
            label="Connected"
            value={connected.length}
            sublabel={`of ${connections.length} configured`}
            href="/connections"
          />
          <MetricCard
            icon="⚠️"
            label="Pending Syncs"
            value={pendingSuggestions}
            sublabel="events unprotected"
            href="/sync"
            variant={pendingSuggestions > 0 ? 'warning' : undefined}
          />
          <MetricCard
            icon="✨"
            label="AI Suggestions"
            value={aiCount}
            sublabel="wellness blocks"
            href="/ai-coach"
            variant={aiCount > 0 ? 'primary' : undefined}
          />
          <MetricCard
            icon={errors.length > 0 ? '⚠️' : '💚'}
            label="Sync Health"
            value={errors.length > 0 ? `${errors.length} errors` : 'Healthy'}
            sublabel={errors.length > 0 ? 'needs attention' : 'all systems go'}
            variant={errors.length > 0 ? 'warning' : undefined}
          />
        </div>

        {/* Connections Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Calendar Connections</h3>
                <Link href="/connections">
                  <Button variant="ghost" size="sm" className="text-xs">Manage →</Button>
                </Link>
              </div>
              {connections.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-muted-foreground text-sm">No calendars connected yet</p>
                  <Link href="/connections">
                    <Button size="sm" className="mt-3">Connect Your First Calendar</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {connections.map(conn => (
                    <div key={conn.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-accent/40 hover:bg-accent/60 transition-colors">
                      <ProviderDot provider={conn.provider} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{conn.accountEmail}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {conn.lastSyncAt ? `Synced ${timeAgo(conn.lastSyncAt)}` : 'Never synced'}
                        </p>
                      </div>
                      <Badge variant={conn.status === 'connected' ? 'success' : 'destructive'} className="text-[10px]">
                        {conn.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold text-sm mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <ActionCard icon="🔗" label="Connect Calendar" href="/connections" />
                <ActionCard icon="📅" label="View Calendar" href="/calendar" />
                <ActionCard icon="🔄" label="Sync Inbox" href="/sync" count={pendingSuggestions} />
                <ActionCard icon="✨" label="AI Coach" href="/ai-coach" count={aiCount} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function MetricCard({ icon, label, value, sublabel, href, variant }: {
  icon: string; label: string; value: string | number; sublabel: string; href?: string; variant?: 'warning' | 'primary';
}) {
  const borderClass = variant === 'warning' ? 'border-amber-500/30' : variant === 'primary' ? 'border-primary/30' : '';
  const content = (
    <Card className={`hover:border-primary/30 transition-colors cursor-pointer ${borderClass}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <span className="text-2xl">{icon}</span>
          <span className={`text-2xl font-bold ${variant === 'warning' ? 'text-amber-400' : variant === 'primary' ? 'text-primary' : ''}`}>
            {value}
          </span>
        </div>
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[11px] text-muted-foreground">{sublabel}</p>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

function ActionCard({ icon, label, href, count }: { icon: string; label: string; href: string; count?: number }) {
  return (
    <Link href={href}>
      <div className="p-4 rounded-lg border border-border hover:border-primary/30 hover:bg-accent/50 transition-all cursor-pointer group">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xl group-hover:scale-110 transition-transform">{icon}</span>
          {count !== undefined && count > 0 && (
            <span className="text-[10px] font-bold bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">{count}</span>
          )}
        </div>
        <p className="text-xs font-medium">{label}</p>
      </div>
    </Link>
  );
}

function ProviderDot({ provider }: { provider: string }) {
  const colors: Record<string, string> = {
    google: 'bg-google',
    microsoft: 'bg-microsoft',
    yahoo: 'bg-yahoo',
    icloud: 'bg-icloud',
  };
  return <div className={`w-3 h-3 rounded-full ${colors[provider] || 'bg-muted'}`} />;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
