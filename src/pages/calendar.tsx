import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface CalEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  provider: string;
  isMirrorBlock: boolean;
  isAiBlock: boolean;
  connection: { provider: string; accountEmail: string; displayName: string | null };
}

const PROVIDER_COLORS: Record<string, string> = {
  google: '#EA4335',
  microsoft: '#0078D4',
  yahoo: '#6001D2',
  icloud: '#A2AAAD',
};

export default function CalendarPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  useEffect(() => {
    if (session) loadEvents();
  }, [session]);

  async function loadEvents() {
    setLoading(true);
    try {
      const res = await fetch('/api/events');
      const data = await res.json();
      setEvents(data.events || []);
    } finally {
      setLoading(false);
    }
  }

  if (!session) return null;

  // Group events by day for next 7 days
  const now = new Date();
  const days: Array<{ date: Date; key: string; events: CalEvent[] }> = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    d.setHours(0, 0, 0, 0);
    const key = d.toISOString().split('T')[0];
    days.push({
      date: d,
      key,
      events: events.filter(e => new Date(e.start).toISOString().split('T')[0] === key),
    });
  }

  const mirrorCount = events.filter(e => e.isMirrorBlock).length;
  const aiCount = events.filter(e => e.isAiBlock).length;

  return (
    <AppShell title="Unified Calendar">
      <div className="max-w-6xl space-y-6">
        {/* Legend */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs">
            <LegendItem color="#EA4335" label="Google" />
            <LegendItem color="#0078D4" label="Outlook" />
            <LegendItem color="#6001D2" label="Yahoo" />
            <LegendItem color="#A2AAAD" label="iCloud" />
            <LegendItem color="#6B7280" label={`Mirror (${mirrorCount})`} dashed />
            <LegendItem color="#10B981" label={`AI (${aiCount})`} />
          </div>
          <Button variant="outline" size="sm" onClick={loadEvents}>Refresh</Button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Loading events...</div>
        ) : events.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-xl font-semibold mb-1">No events yet</p>
              <p className="text-muted-foreground mb-4">Connect calendars and sync to see your unified timeline.</p>
              <Button onClick={() => router.push('/connections')}>Connect Calendars</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-7 gap-2">
            {days.map(day => {
              const isToday = day.date.toDateString() === now.toDateString();
              return (
                <div
                  key={day.key}
                  className={`min-h-[320px] rounded-xl border p-3 transition-colors ${
                    isToday ? 'border-primary/40 bg-primary/5' : 'border-border bg-card/30'
                  }`}
                >
                  {/* Day header */}
                  <div className="text-center mb-3 pb-2 border-b border-border/50">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                      {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className={`text-lg font-bold ${isToday ? 'text-primary' : ''}`}>
                      {day.date.getDate()}
                    </div>
                  </div>

                  {/* Events */}
                  <div className="space-y-1.5">
                    {day.events.map(event => (
                      <EventPill key={event.id} event={event} />
                    ))}
                    {day.events.length === 0 && (
                      <p className="text-[10px] text-muted-foreground text-center pt-4">No events</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function EventPill({ event }: { event: CalEvent }) {
  const startTime = new Date(event.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  let borderColor = PROVIDER_COLORS[event.provider] || '#6B7280';
  let bgClass = 'bg-card/80';
  let extra = '';

  if (event.isMirrorBlock) {
    borderColor = '#6B7280';
    bgClass = 'bg-mirror/5';
    extra = '🔗';
  } else if (event.isAiBlock) {
    borderColor = '#10B981';
    bgClass = 'bg-ai/5';
    extra = '✨';
  }

  return (
    <div
      className={`p-2 rounded-md text-[11px] border-l-[3px] ${bgClass} hover:brightness-110 transition-all cursor-default`}
      style={{ borderLeftColor: borderColor }}
      title={`${event.title}\n${event.connection.accountEmail}\n${startTime}`}
    >
      <div className="font-medium truncate leading-tight">
        {extra && <span className="mr-0.5">{extra}</span>}
        {event.title}
      </div>
      <div className="text-muted-foreground mt-0.5">{startTime}</div>
    </div>
  );
}

function LegendItem({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={`w-2.5 h-2.5 rounded-sm ${dashed ? 'border border-dashed' : ''}`}
        style={{ backgroundColor: dashed ? 'transparent' : color, borderColor: dashed ? color : undefined }}
      />
      <span className="text-muted-foreground">{label}</span>
    </span>
  );
}
