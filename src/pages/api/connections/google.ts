import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST: Initiate Google Calendar OAuth connection.
 * Stores the connection after OAuth callback provides tokens.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { customer: true } });
  if (!user?.customerId) return res.status(400).json({ error: 'No customer account' });

  if (req.method === 'POST') {
    // Receive OAuth tokens from the frontend OAuth flow
    const { accessToken, refreshToken, email, displayName } = req.body;

    if (!accessToken || !email) {
      return res.status(400).json({ error: 'Missing accessToken or email' });
    }

    // Check if connection already exists
    const existing = await prisma.calendarConnection.findFirst({
      where: { customerId: user.customerId, provider: 'google', accountEmail: email },
    });

    if (existing) {
      // Update tokens
      await prisma.calendarConnection.update({
        where: { id: existing.id },
        data: {
          accessTokenEncrypted: accessToken,
          refreshTokenEncrypted: refreshToken || existing.refreshTokenEncrypted,
          status: 'connected',
          lastError: null,
        },
      });
      return res.status(200).json({ connectionId: existing.id, updated: true });
    }

    // Create new connection
    const connection = await prisma.calendarConnection.create({
      data: {
        customerId: user.customerId,
        userId,
        provider: 'google',
        accountEmail: email,
        displayName: displayName || email,
        accessTokenEncrypted: accessToken,
        refreshTokenEncrypted: refreshToken,
        calendarId: 'primary',
        status: 'connected',
      },
    });

    return res.status(201).json({ connectionId: connection.id });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
