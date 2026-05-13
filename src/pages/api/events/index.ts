import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET: Get all calendar events for the current user's customer (next 7 days).
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.status(400).json({ error: 'No customer account' });

  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const events = await prisma.calendarEvent.findMany({
    where: {
      customerId: user.customerId,
      status: 'active',
      start: { gte: now },
      end: { lte: weekEnd },
    },
    include: {
      connection: {
        select: { provider: true, accountEmail: true, displayName: true },
      },
    },
    orderBy: { start: 'asc' },
  });

  return res.status(200).json({ events });
}
