import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding CalendarMesh AI database...');

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@calendarmesh.ai' },
    update: {},
    create: {
      email: 'admin@calendarmesh.ai',
      name: 'Admin',
      role: 'admin',
    },
  });
  console.log('  ✓ Admin user:', admin.email);

  // Create demo customer
  const customer = await prisma.customer.upsert({
    where: { id: 'demo-customer-001' },
    update: {},
    create: {
      id: 'demo-customer-001',
      name: 'Founder Demo Ltd',
      plan: 'founder',
      status: 'active',
    },
  });
  console.log('  ✓ Customer:', customer.name);

  // Create customer owner
  const owner = await prisma.user.upsert({
    where: { email: 'founder@demo.com' },
    update: { customerId: customer.id },
    create: {
      email: 'founder@demo.com',
      name: 'Alex Founder',
      role: 'customer_owner',
      customerId: customer.id,
    },
  });
  console.log('  ✓ Customer owner:', owner.email);

  // Create demo calendar connections (these will work with real credentials when provided)
  const connections = [
    {
      id: 'conn-google-1',
      provider: 'google' as const,
      accountEmail: 'alex@startup.io',
      displayName: 'Google (Startup)',
    },
    {
      id: 'conn-google-2',
      provider: 'google' as const,
      accountEmail: 'alex.consulting@gmail.com',
      displayName: 'Google (Consulting)',
    },
    {
      id: 'conn-microsoft',
      provider: 'microsoft' as const,
      accountEmail: 'alex@hotmail.com',
      displayName: 'Outlook/Hotmail',
    },
    {
      id: 'conn-yahoo',
      provider: 'yahoo' as const,
      accountEmail: 'alex.founder@yahoo.com',
      displayName: 'Yahoo',
    },
    {
      id: 'conn-icloud',
      provider: 'icloud' as const,
      accountEmail: 'alex@icloud.com',
      displayName: 'iCloud',
    },
  ];

  for (const conn of connections) {
    await prisma.calendarConnection.upsert({
      where: { id: conn.id },
      update: {},
      create: {
        id: conn.id,
        customerId: customer.id,
        userId: owner.id,
        provider: conn.provider,
        accountEmail: conn.accountEmail,
        displayName: conn.displayName,
        status: 'connected',
      },
    });
  }
  console.log('  ✓ Calendar connections:', connections.length);

  // Create demo events (fallback data when real connectors aren't configured)
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - now.getDay() + 1);
  monday.setHours(0, 0, 0, 0);

  function dayAt(dayOffset: number, hour: number, min = 0): Date {
    const d = new Date(monday);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, min, 0, 0);
    return d;
  }

  const demoEvents = [
    // Google 1 events
    { connectionId: 'conn-google-1', provider: 'google' as const, title: 'Team Standup', start: dayAt(0, 9), end: dayAt(0, 9, 30) },
    { connectionId: 'conn-google-1', provider: 'google' as const, title: 'Investor Call — Series A', start: dayAt(1, 14), end: dayAt(1, 15) },
    { connectionId: 'conn-google-1', provider: 'google' as const, title: 'Product Review', start: dayAt(2, 10), end: dayAt(2, 11) },
    { connectionId: 'conn-google-1', provider: 'google' as const, title: 'Sprint Planning', start: dayAt(3, 9), end: dayAt(3, 10, 30) },
    { connectionId: 'conn-google-1', provider: 'google' as const, title: 'Customer Demo', start: dayAt(4, 11), end: dayAt(4, 12) },
    // Google 2 events
    { connectionId: 'conn-google-2', provider: 'google' as const, title: 'Consulting: Strategy Session', start: dayAt(0, 14), end: dayAt(0, 16) },
    { connectionId: 'conn-google-2', provider: 'google' as const, title: 'Consulting: Client Workshop', start: dayAt(2, 14), end: dayAt(2, 16) },
    // Microsoft events
    { connectionId: 'conn-microsoft', provider: 'microsoft' as const, title: 'Board Meeting', start: dayAt(1, 10), end: dayAt(1, 12) },
    { connectionId: 'conn-microsoft', provider: 'microsoft' as const, title: 'Quarterly Review', start: dayAt(3, 15), end: dayAt(3, 16, 30) },
    { connectionId: 'conn-microsoft', provider: 'microsoft' as const, title: 'Team Lunch', start: dayAt(4, 12), end: dayAt(4, 13) },
    // Yahoo events
    { connectionId: 'conn-yahoo', provider: 'yahoo' as const, title: 'Dentist Appointment', start: dayAt(1, 8), end: dayAt(1, 9) },
    { connectionId: 'conn-yahoo', provider: 'yahoo' as const, title: 'Podcast Recording', start: dayAt(2, 16), end: dayAt(2, 17, 30) },
    { connectionId: 'conn-yahoo', provider: 'yahoo' as const, title: 'Advisor Catch-up', start: dayAt(3, 11), end: dayAt(3, 12) },
    // iCloud events
    { connectionId: 'conn-icloud', provider: 'icloud' as const, title: 'School Pickup', start: dayAt(0, 15, 30), end: dayAt(0, 16) },
    { connectionId: 'conn-icloud', provider: 'icloud' as const, title: 'Date Night', start: dayAt(4, 19), end: dayAt(4, 21) },
  ];

  for (const event of demoEvents) {
    await prisma.calendarEvent.create({
      data: {
        customerId: customer.id,
        connectionId: event.connectionId,
        provider: event.provider,
        providerEventId: `demo-${event.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
        title: event.title,
        start: event.start,
        end: event.end,
        timezone: 'UTC',
      },
    });
  }
  console.log('  ✓ Demo events:', demoEvents.length);

  // Create subscription
  await prisma.subscription.upsert({
    where: { customerId: customer.id },
    update: {},
    create: {
      customerId: customer.id,
      plan: 'founder',
      status: 'active',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });
  console.log('  ✓ Subscription created');

  console.log('\n✅ Seed complete!');
  console.log('\nDemo accounts:');
  console.log('  Admin: admin@calendarmesh.ai');
  console.log('  Customer: founder@demo.com');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
