import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Recommendation {
  id: string;
  type: string;
  title: string;
  start: string;
  end: string;
  explanation: string;
  score: number;
  status: string;
}

const TYPE_META: Record<string, { icon: string; color: string; label: string }> = {
  deep_work: { icon: '🧠', color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30', label: 'Deep Work' },
  fitness: { icon: '💪', color: 'from-orange-500/20 to-red-500/20 border-orange-500/30', label: 'Fitness' },
  reading: { icon: '📚', color: 'from-amber-500/20 to-yellow-500/20 border-amber-500/30', label: 'Reading' },
  sleep: { icon: '😴', color: 'from-purple-500/20 to-violet-500/20 border-purple-500/30', label: 'Sleep' },
  family: { icon: '👨‍👩‍👧‍👦', color: 'from-pink-500/20 to-rose-500/20 border-pink-500/30', label: 'Family' },
  recovery: { icon: '🧘', color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30', label: 'Recovery' },
};

export default function AICoachPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [generating, setGenerating] = useState(false);
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  useEffect(() => {
    if (session) loadRecommendations();
  }, [session]);

  async function loadRecommendations() {
    const res = await fetch('/api/ai/recommend');
    const data = await res.json();
    setRecommendations(data.recommendations || []);
  }

  async function generate() {
    setGenerating(true);
    try {
      await fetch('/api/ai/recommend', { method: 'POST' });
      await loadRecommendations();
    } finally {
      setGenerating(false);
    }
  }

  async function handleAction(id: string, action: 'accept' | 'reject') {
    setActing(id);
    try {
      await fetch('/api/ai/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recommendationId: id, action }),
      });
      await loadRecommendations();
    } finally {
      setActing(null);
    }
  }

  if (!session) return null;

  const suggested = recommendations.filter(r => r.status === 'suggested');
  const applied = recommendations.filter(r => r.status === 'accepted' || r.status === 'applied');

  return (
    <AppShell title="AI Time Coach">
      <div className="max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground text-sm">
            AI analyzes your real calendar and recommends blocks for work-life balance.
          </p>
          <Button onClick={generate} disabled={generating} size="lg">
            {generating ? '⟳ Analyzing schedule...' : '✨ Generate Recommendations'}
          </Button>
        </div>

        {/* How it works */}
        <div className="grid grid-cols-3 gap-3">
          <StepCard step="1" title="Analyze" description="AI scans your next 7 days across all calendars" />
          <StepCard step="2" title="Recommend" description="Finds optimal slots for wellness categories" />
          <StepCard step="3" title="Protect" description="Accepted blocks sync to all calendars as busy" />
        </div>

        {/* Suggested */}
        {suggested.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">Recommendations</h2>
              <Badge variant="success">{suggested.length} suggestions</Badge>
            </div>
            <div className="space-y-3 stagger-children">
              {suggested.map(rec => {
                const meta = TYPE_META[rec.type] || { icon: '📅', color: 'from-gray-500/20 to-gray-500/20 border-border', label: rec.type };
                const duration = Math.round((new Date(rec.end).getTime() - new Date(rec.start).getTime()) / 60000);

                return (
                  <Card key={rec.id} className={`bg-gradient-to-r ${meta.color} border`}>
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">{meta.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{meta.label}</span>
                            <Badge variant="outline" className="text-[10px]">{duration} min</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {new Date(rec.start).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                            {' · '}
                            {new Date(rec.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                            {' – '}
                            {new Date(rec.end).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                          </p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{rec.explanation}</p>
                        </div>
                        <div className="flex flex-col gap-2 flex-shrink-0">
                          <Button size="sm" onClick={() => handleAction(rec.id, 'accept')} disabled={acting === rec.id}>
                            {acting === rec.id ? '...' : 'Accept'}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleAction(rec.id, 'reject')} disabled={acting === rec.id}>
                            Skip
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Applied */}
        {applied.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-semibold text-primary">✓ Applied to Calendar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {applied.map(rec => {
                const meta = TYPE_META[rec.type] || { icon: '📅', color: '', label: rec.type };
                return (
                  <div key={rec.id} className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <span className="text-xl">{meta.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{meta.label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(rec.start).toLocaleDateString('en-US', { weekday: 'short' })}
                        {' '}
                        {new Date(rec.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                      </p>
                    </div>
                    <Badge variant="success" className="text-[10px]">Synced</Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {suggested.length === 0 && applied.length === 0 && !generating && (
          <Card>
            <CardContent className="py-16 text-center">
              <div className="text-4xl mb-3">✨</div>
              <p className="text-xl font-semibold mb-1">Ready to optimize your week</p>
              <p className="text-muted-foreground mb-4">
                Connect calendars and sync events first, then generate AI recommendations.
              </p>
              <Button onClick={generate}>Generate Recommendations</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

function StepCard({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="p-4 rounded-xl border border-border bg-card/50">
      <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center mb-2">{step}</div>
      <p className="text-sm font-medium mb-0.5">{title}</p>
      <p className="text-[11px] text-muted-foreground">{description}</p>
    </div>
  );
}
