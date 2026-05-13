import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) router.replace('/dashboard');
  }, [session, router]);

  if (status === 'loading') return null;

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 px-8 py-4 flex items-center justify-between glass">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-primary/20">
            C
          </div>
          <span className="font-bold text-lg tracking-tight">CalendarMesh AI</span>
        </div>
        <Link href="/auth/signin">
          <Button>Sign In</Button>
        </Link>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-8">
        <div className="max-w-4xl text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/50 text-xs text-muted-foreground mb-4">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Real-time cross-provider calendar sync
          </div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.1]">
            Sync every calendar.
            <br />
            <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
              Protect every hour.
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Connect Google, Outlook, Yahoo, and iCloud. Detect unsynced availability.
            Create privacy-safe mirror blocks. Let AI protect time for what matters.
          </p>

          <div className="flex items-center justify-center gap-4 pt-2">
            <Link href="/auth/signin">
              <Button size="lg" className="h-12 px-8 text-base shadow-lg shadow-primary/20">
                Get Started Free
              </Button>
            </Link>
            <Link href="#how">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                How It Works
              </Button>
            </Link>
          </div>

          {/* Provider logos */}
          <div className="flex items-center justify-center gap-6 pt-8 text-muted-foreground text-sm">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-google" /> Google</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-microsoft" /> Outlook</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-yahoo" /> Yahoo</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-icloud" /> iCloud</span>
          </div>
        </div>
      </main>

      {/* Features */}
      <section id="how" className="relative z-10 border-t border-border py-20 px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How CalendarMesh AI works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Feature
              step="1"
              icon="🔗"
              title="Connect"
              description="Link your Google, Outlook, Yahoo, and iCloud calendars. Support for multiple accounts per provider."
            />
            <Feature
              step="2"
              icon="🔄"
              title="Sync & Protect"
              description="Detect events missing from other calendars. One click creates privacy-safe busy blocks everywhere."
            />
            <Feature
              step="3"
              icon="✨"
              title="AI Balance"
              description="AI finds gaps and recommends blocks for deep work, fitness, reading, sleep, family, and recovery."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-6 px-8 text-center text-xs text-muted-foreground">
        CalendarMesh AI · Cross-provider calendar sync · Privacy-safe by default
      </footer>
    </div>
  );
}

function Feature({ step, icon, title, description }: { step: string; icon: string; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl border border-border bg-card/50 hover:border-primary/30 transition-colors">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-7 h-7 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">{step}</div>
        <span className="text-2xl">{icon}</span>
      </div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
