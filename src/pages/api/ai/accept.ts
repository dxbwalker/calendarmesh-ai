import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { applyRecommendation } from '@/lib/ai-recommender';

/**
 * POST: Accept or reject an AI recommendation.
 * Body: { recommendationId, action: 'accept' | 'reject' }
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const { recommendationId, action } = req.body;
  if (!recommendationId || !action) {
    return res.status(400).json({ error: 'Missing recommendationId or action' });
  }

  if (action === 'reject') {
    await prisma.aiRecommendation.update({
      where: { id: recommendationId },
      data: { status: 'rejected' },
    });
    return res.status(200).json({ success: true });
  }

  if (action === 'accept') {
    // Mark as accepted
    await prisma.aiRecommendation.update({
      where: { id: recommendationId },
      data: { status: 'accepted' },
    });

    // Apply — create events in calendars
    try {
      await applyRecommendation(recommendationId);
      return res.status(200).json({ success: true, applied: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      return res.status(500).json({ error: msg });
    }
  }

  return res.status(400).json({ error: 'Invalid action' });
}
