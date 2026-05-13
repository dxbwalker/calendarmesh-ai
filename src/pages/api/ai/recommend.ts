import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateRecommendations } from '@/lib/ai-recommender';

/**
 * POST: Generate AI recommendations for the current user.
 * GET: Get existing recommendations.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.status(400).json({ error: 'No customer account' });

  if (req.method === 'POST') {
    const created = await generateRecommendations(user.customerId);
    const recommendations = await prisma.aiRecommendation.findMany({
      where: { customerId: user.customerId, status: 'suggested' },
      orderBy: { score: 'desc' },
    });
    return res.status(200).json({ created, recommendations });
  }

  if (req.method === 'GET') {
    const recommendations = await prisma.aiRecommendation.findMany({
      where: { customerId: user.customerId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return res.status(200).json({ recommendations });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
