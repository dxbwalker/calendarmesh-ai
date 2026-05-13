import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getConnector } from '@/lib/calendar';

/**
 * POST: Connect Yahoo or iCloud calendar via CalDAV credentials.
 * Body: { provider: 'yahoo' | 'icloud', email, appPassword, caldavUrl? }
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.status(400).json({ error: 'No customer account' });

  if (req.method === 'POST') {
    const { provider, email, appPassword, caldavUrl } = req.body;

    if (!provider || !email || !appPassword) {
      return res.status(400).json({ error: 'Missing provider, email, or appPassword' });
    }

    if (provider !== 'yahoo' && provider !== 'icloud') {
      return res.status(400).json({ error: 'Provider must be yahoo or icloud' });
    }

    const defaultUrl = provider === 'yahoo'
      ? 'https://caldav.calendar.yahoo.com/dav/'
      : 'https://caldav.icloud.com/';

    // Check for existing connection
    const existing = await prisma.calendarConnection.findFirst({
      where: { customerId: user.customerId, provider, accountEmail: email },
    });

    if (existing) {
      await prisma.calendarConnection.update({
        where: { id: existing.id },
        data: {
          appSpecificPasswordEncrypted: appPassword,
          caldavUrl: caldavUrl || defaultUrl,
          status: 'connected',
          lastError: null,
        },
      });

      // Test connection
      const connector = getConnector(provider);
      const isValid = await connector.testConnection(existing.id);
      if (!isValid) {
        await prisma.calendarConnection.update({
          where: { id: existing.id },
          data: { status: 'error', lastError: 'Connection test failed — check credentials' },
        });
        return res.status(400).json({ error: 'Connection test failed. Check your credentials.' });
      }

      return res.status(200).json({ connectionId: existing.id, updated: true });
    }

    // Create new connection
    const connection = await prisma.calendarConnection.create({
      data: {
        customerId: user.customerId,
        userId,
        provider,
        accountEmail: email,
        displayName: email,
        appSpecificPasswordEncrypted: appPassword,
        caldavUrl: caldavUrl || defaultUrl,
        status: 'connected',
      },
    });

    // Test connection
    const connector = getConnector(provider);
    const isValid = await connector.testConnection(connection.id);
    if (!isValid) {
      await prisma.calendarConnection.update({
        where: { id: connection.id },
        data: { status: 'error', lastError: 'Connection test failed — check credentials' },
      });
      return res.status(400).json({ error: 'Connection test failed. Check your app-specific password.', connectionId: connection.id });
    }

    return res.status(201).json({ connectionId: connection.id });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
