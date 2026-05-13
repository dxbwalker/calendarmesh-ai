import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET: List all calendar connections for the current user's customer.
 * DELETE: Disconnect a calendar connection.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.status(400).json({ error: 'No customer account' });

  if (req.method === 'GET') {
    const connections = await prisma.calendarConnection.findMany({
      where: { customerId: user.customerId },
      select: {
        id: true,
        provider: true,
        accountEmail: true,
        displayName: true,
        status: true,
        lastSyncAt: true,
        lastError: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return res.status(200).json({ connections });
  }

  if (req.method === 'DELETE') {
    const { connectionId } = req.body;
    if (!connectionId) return res.status(400).json({ error: 'Missing connectionId' });

    await prisma.calendarConnection.update({
      where: { id: connectionId },
      data: { status: 'disconnected' },
    });

    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
