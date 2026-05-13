import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * Admin: View sync logs across all customers.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const role = (session.user as { role?: string }).role;
  if (role !== 'admin') return res.status(403).json({ error: 'Admin access required' });

  const { customerId } = req.query;

  const where = customerId ? { customerId: customerId as string } : {};

  const syncActions = await prisma.syncAction.findMany({
    where,
    include: {
      customer: { select: { name: true } },
      targetConnection: { select: { provider: true, accountEmail: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return res.status(200).json({ syncActions });
}
