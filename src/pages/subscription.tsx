import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const PLANS = [
  {
    key: 'free',
    name: 'Free',
    price: '$0',
    features: ['2 calendar connections', 'Manual sync', '5 AI recommendations/week'],
  },
  {
    key: 'founder',
    name: 'Founder',
    price: '$19/mo',
    features: ['5 calendar connections', 'Hourly auto-sync', 'Unlimited AI recommendations', 'Priority support'],
    popular: true,
  },
  {
    key: 'team',
    name: 'Team',
    price: '$49/mo',
    features: ['15 calendar connections', '15-min auto-sync', 'Multi-user workspace', 'Admin dashboard', 'Priority support'],
  },
];

export default function SubscriptionPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState('free');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  async function handleCheckout(plan: string) {
    setLoading(true);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  async function openPortal() {
    setLoading(true);
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  if (!session) return null;

  return (
    <AppShell>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Subscription</h1>
          <p className="text-muted-foreground">Manage your plan and billing</p>
        </div>

        {/* Current Plan */}
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current Plan</p>
              <p className="text-lg font-bold capitalize">{currentPlan}</p>
            </div>
            <Button variant="outline" onClick={openPortal} disabled={loading}>
              Manage Subscription
            </Button>
          </CardContent>
        </Card>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map(plan => (
            <Card key={plan.key} className={plan.popular ? 'border-primary' : ''}>
              <CardHeader>
                {plan.popular && <Badge className="w-fit mb-2">Most Popular</Badge>}
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription className="text-2xl font-bold text-foreground">{plan.price}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map(f => (
                    <li key={f} className="text-sm flex items-center gap-2">
                      <span className="text-primary">✓</span> {f}
                    </li>
                  ))}
                </ul>
                {plan.key === currentPlan ? (
                  <Button variant="outline" className="w-full" disabled>Current Plan</Button>
                ) : plan.key === 'free' ? (
                  <Button variant="outline" className="w-full" disabled>Downgrade</Button>
                ) : (
                  <Button className="w-full" onClick={() => handleCheckout(plan.key)} disabled={loading}>
                    Upgrade to {plan.name}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
