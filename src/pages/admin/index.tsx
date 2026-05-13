import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Customer {
  id: string;
  name: string;
  plan: string;
  status: string;
  createdAt: string;
  users: Array<{ id: string; email: string | null; role: string }>;
  calendarConnections: Array<{ id: string; provider: string; status: string; lastSyncAt: string | null; lastError: string | null }>;
  subscription: { plan: string; status: string; currentPeriodEnd: string | null } | null;
  _count: { calendarEvents: number; syncActions: number };
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', ownerEmail: '', plan: 'free' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  useEffect(() => {
    if (session) {
      const role = (session.user as { role?: string })?.role;
      if (role !== 'admin') router.replace('/dashboard');
      else loadCustomers();
    }
  }, [session, router]);

  async function loadCustomers() {
    const res = await fetch('/api/admin/customers');
    const data = await res.json();
    setCustomers(data.customers || []);
  }

  async function createCustomer() {
    if (!newCustomer.name) return;
    setLoading(true);
    try {
      await fetch('/api/admin/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      });
      setShowCreate(false);
      setNewCustomer({ name: '', ownerEmail: '', plan: 'free' });
      await loadCustomers();
    } finally {
      setLoading(false);
    }
  }

  async function updateCustomer(customerId: string, data: Record<string, string>) {
    await fetch('/api/admin/customers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId, ...data }),
    });
    await loadCustomers();
  }

  if (!session) return null;

  return (
    <AppShell>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage customers, subscriptions, and sync health</p>
          </div>
          <Button onClick={() => setShowCreate(true)}>+ Create Customer</Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Customers" value={customers.length} />
          <StatCard label="Active" value={customers.filter(c => c.status === 'active').length} />
          <StatCard label="Trial" value={customers.filter(c => c.status === 'trial').length} />
          <StatCard label="Sync Errors" value={customers.reduce((acc, c) => acc + c.calendarConnections.filter(cc => cc.status === 'error').length, 0)} variant="warning" />
        </div>

        {/* Create Customer Form */}
        {showCreate && (
          <Card className="border-primary/30">
            <CardHeader>
              <CardTitle className="text-lg">Create New Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-sm font-medium">Company Name</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border text-sm"
                  value={newCustomer.name}
                  onChange={e => setNewCustomer(c => ({ ...c, name: e.target.value }))}
                  placeholder="Founder Demo Ltd"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Owner Email (invite)</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border text-sm"
                  value={newCustomer.ownerEmail}
                  onChange={e => setNewCustomer(c => ({ ...c, ownerEmail: e.target.value }))}
                  placeholder="founder@example.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Plan</label>
                <select
                  className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border text-sm"
                  value={newCustomer.plan}
                  onChange={e => setNewCustomer(c => ({ ...c, plan: e.target.value }))}
                >
                  <option value="free">Free</option>
                  <option value="founder">Founder</option>
                  <option value="team">Team</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={createCustomer} disabled={loading}>Create</Button>
                <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Customer List */}
        <div className="space-y-3">
          {customers.map(customer => (
            <Card key={customer.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{customer.name}</span>
                      <StatusBadge status={customer.status} />
                      <Badge variant="outline" className="text-xs">{customer.plan}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      <p>Owner: {customer.users.find(u => u.role === 'customer_owner')?.email || 'None'}</p>
                      <p>Calendars: {customer.calendarConnections.length} connected ({customer.calendarConnections.filter(c => c.status === 'error').length} errors)</p>
                      <p>Events: {customer._count.calendarEvents} | Sync Actions: {customer._count.syncActions}</p>
                      {customer.subscription && (
                        <p>Subscription: {customer.subscription.status} (expires {customer.subscription.currentPeriodEnd ? new Date(customer.subscription.currentPeriodEnd).toLocaleDateString() : 'N/A'})</p>
                      )}
                    </div>

                    {/* Connection details */}
                    {customer.calendarConnections.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {customer.calendarConnections.map(conn => (
                          <Badge
                            key={conn.id}
                            variant={conn.status === 'connected' ? 'success' : 'destructive'}
                            className="text-xs"
                          >
                            {conn.provider} {conn.status === 'error' && `⚠`}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {customer.status !== 'cancelled' && (
                      <Button size="sm" variant="ghost" onClick={() => updateCustomer(customer.id, { status: 'cancelled' })}>
                        Disable
                      </Button>
                    )}
                    {customer.status === 'cancelled' && (
                      <Button size="sm" variant="ghost" onClick={() => updateCustomer(customer.id, { status: 'active' })}>
                        Enable
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ label, value, variant }: { label: string; value: number; variant?: 'warning' }) {
  return (
    <Card className={variant === 'warning' && value > 0 ? 'border-amber-500/30' : ''}>
      <CardContent className="p-4 text-center">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, 'success' | 'warning' | 'destructive' | 'secondary'> = {
    active: 'success',
    trial: 'secondary',
    past_due: 'warning',
    cancelled: 'destructive',
  };
  return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
}
