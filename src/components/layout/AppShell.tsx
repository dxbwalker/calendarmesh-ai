import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/connections', label: 'Connections', icon: '🔗' },
  { href: '/calendar', label: 'Calendar', icon: '📅' },
  { href: '/sync', label: 'Sync Inbox', icon: '🔄' },
  { href: '/ai-coach', label: 'AI Coach', icon: '✨' },
  { href: '/subscription', label: 'Billing', icon: '💳' },
];

const ADMIN_ITEMS = [
  { href: '/admin', label: 'Admin', icon: '⚙️' },
];

export function AppShell({ children, title }: { children: React.ReactNode; title?: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const isAdmin = (session?.user as { role?: string })?.role === 'admin';

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-[260px] fixed inset-y-0 left-0 z-30 flex flex-col border-r border-border bg-card/80 backdrop-blur-xl">
        {/* Brand */}
        <div className="h-16 flex items-center px-5 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold relative overflow-hidden"
              style={{
                background: 'linear-gradient(155deg, oklch(0.55 0.16 270), oklch(0.32 0.10 275))',
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.10), 0 1px 2px rgba(0,0,0,0.4)',
              }}>
              <div className="absolute inset-[5px] opacity-85 mix-blend-screen"
                style={{
                  background: `radial-gradient(circle at 50% 50%, #fff 0 1.4px, transparent 1.8px) 0 0/9px 9px, radial-gradient(circle at 50% 50%, #fff 0 1.1px, transparent 1.5px) 4.5px 4.5px/9px 9px`,
                }} />
            </div>
            <div>
              <span className="font-semibold text-[14.5px] tracking-[-0.01em]">CalendarMesh</span>
              <span className="ml-0.5 text-[var(--ink-55)] font-medium"> AI</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const isActive = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary/10 text-primary shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                <span className="text-base w-5 text-center">{item.icon}</span>
                <span>{item.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}

          {isAdmin && (
            <>
              <div className="my-3 mx-3 border-t border-border" />
              <p className="px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Admin</p>
              {ADMIN_ITEMS.map(item => {
                const isActive = router.pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <span className="text-base w-5 text-center">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-accent transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/60 to-blue-500/60 flex items-center justify-center text-xs font-bold text-white">
              {session?.user?.name?.[0] || session?.user?.email?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium truncate">{session?.user?.name || 'User'}</p>
              <p className="text-[11px] text-muted-foreground truncate">{session?.user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full mt-1 text-xs text-muted-foreground" onClick={() => signOut()}>
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-[260px] min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-8 border-b border-border glass">
          <h1 className="text-lg font-semibold">{title || ''}</h1>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Real-time sync
            </span>
          </div>
        </header>

        {/* Page content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
