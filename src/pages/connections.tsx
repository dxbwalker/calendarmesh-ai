import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Connection {
  id: string;
  provider: string;
  accountEmail: string;
  displayName: string | null;
  status: string;
  lastSyncAt: string | null;
  lastError: string | null;
}

const PROVIDERS = [
  {
    key: 'google',
    name: 'Google Calendar',
    icon: '🔴',
    color: 'border-google/30',
    description: 'Connect one or more Google accounts. Supports Gmail and Google Workspace.',
    multi: true,
    oauth: true,
  },
  {
    key: 'microsoft',
    name: 'Outlook / Hotmail',
    icon: '🔵',
    color: 'border-microsoft/30',
    description: 'Connect your Microsoft account via OAuth. Works with Outlook.com, Hotmail, and Microsoft 365.',
    multi: false,
    oauth: true,
  },
  {
    key: 'yahoo',
    name: 'Yahoo Calendar',
    icon: '🟣',
    color: 'border-yahoo/30',
    description: 'Connect via CalDAV. Requires your Yahoo email and an app password (generate at account.yahoo.com).',
    multi: false,
    oauth: false,
  },
  {
    key: 'icloud',
    name: 'iCloud Calendar',
    icon: '⚪',
    color: 'border-icloud/30',
    description: 'Connect via CalDAV. Requires your Apple ID and an app-specific password (generate at appleid.apple.com).',
    multi: false,
    oauth: false,
  },
];

export default function ConnectionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [showCaldavForm, setShowCaldavForm] = useState<'yahoo' | 'icloud' | null>(null);
  const [caldavForm, setCaldavForm] = useState({ email: '', appPassword: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  useEffect(() => {
    if (session) loadConnections();
  }, [session]);

  async function loadConnections() {
    const res = await fetch('/api/connections');
    const data = await res.json();
    setConnections(data.connections || []);
  }

  async function connectCalDAV() {
    if (!showCaldavForm || !caldavForm.email || !caldavForm.appPassword) return;
    setLoading(true);
    try {
      const res = await fetch('/api/connections/caldav', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: showCaldavForm, email: caldavForm.email, appPassword: caldavForm.appPassword }),
      });
      if (res.ok) {
        setShowCaldavForm(null);
        setCaldavForm({ email: '', appPassword: '' });
        await loadConnections();
      } else {
        const err = await res.json();
        alert(err.error || 'Connection failed');
      }
    } finally {
      setLoading(false);
    }
  }

  async function disconnect(connectionId: string) {
    await fetch('/api/connections', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ connectionId }),
    });
    await loadConnections();
  }

  if (!session) return null;

  return (
    <AppShell title="Calendar Connections">
      <div className="max-w-4xl space-y-6">
        <p className="text-muted-foreground text-sm">
          Connect your calendars to enable cross-provider sync. CalendarMesh reads events and creates busy blocks — never modifies your existing events.
        </p>

        {/* Status from OAuth redirect */}
        {router.query.success && (
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm animate-slide-up">
            ✓ Successfully connected {router.query.success} calendar
          </div>
        )}
        {router.query.error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm animate-slide-up">
            ✗ Connection failed: {router.query.error}
          </div>
        )}

        {/* Provider cards */}
        <div className="space-y-4 stagger-children">
          {PROVIDERS.map(provider => {
            const providerConns = connections.filter(c => c.provider === provider.key && c.status !== 'disconnected');
            const canConnect = providerConns.length === 0 || provider.multi;

            return (
              <Card key={provider.key} className={`${provider.color} hover:border-primary/20 transition-colors`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">{provider.icon}</span>
                      <div>
                        <h3 className="font-semibold text-sm">{provider.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5 max-w-md">{provider.description}</p>

                        {/* Connected accounts */}
                        {providerConns.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {providerConns.map(conn => (
                              <div key={conn.id} className="flex items-center gap-2 p-2 rounded-md bg-accent/40">
                                <div className="w-2 h-2 rounded-full bg-primary" />
                                <span className="text-xs font-medium flex-1">{conn.accountEmail}</span>
                                <span className="text-[10px] text-muted-foreground">
                                  {conn.lastSyncAt ? `Synced ${timeAgo(conn.lastSyncAt)}` : 'Not synced'}
                                </span>
                                <Badge variant={conn.status === 'connected' ? 'success' : 'destructive'} className="text-[9px]">
                                  {conn.status}
                                </Badge>
                                <Button variant="ghost" size="sm" className="h-6 text-[10px] text-muted-foreground" onClick={() => disconnect(conn.id)}>
                                  ×
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {canConnect && (
                      <Button
                        size="sm"
                        variant={providerConns.length > 0 ? 'outline' : 'default'}
                        onClick={() => {
                          if (provider.oauth) {
                            window.location.href = `/api/oauth/${provider.key}/start`;
                          } else {
                            setShowCaldavForm(provider.key as 'yahoo' | 'icloud');
                          }
                        }}
                      >
                        {providerConns.length > 0 ? '+ Add Another' : 'Connect'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* CalDAV Form */}
        {showCaldavForm && (
          <Card className="border-primary/30 animate-slide-up">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Connect {showCaldavForm === 'yahoo' ? 'Yahoo' : 'iCloud'} Calendar
              </CardTitle>
              <CardDescription className="text-xs">
                {showCaldavForm === 'yahoo'
                  ? 'Generate an app password at account.yahoo.com → Security → Generate app password.'
                  : 'Generate an app-specific password at appleid.apple.com → Sign-In and Security → App-Specific Passwords.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-xs font-medium">Email</label>
                <input
                  type="email"
                  className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                  placeholder={showCaldavForm === 'yahoo' ? 'you@yahoo.com' : 'you@icloud.com'}
                  value={caldavForm.email}
                  onChange={e => setCaldavForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium">App-Specific Password</label>
                <input
                  type="password"
                  className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                  placeholder="xxxx-xxxx-xxxx-xxxx"
                  value={caldavForm.appPassword}
                  onChange={e => setCaldavForm(f => ({ ...f, appPassword: e.target.value }))}
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button onClick={connectCalDAV} disabled={loading}>
                  {loading ? 'Testing connection...' : 'Connect & Verify'}
                </Button>
                <Button variant="ghost" onClick={() => setShowCaldavForm(null)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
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
