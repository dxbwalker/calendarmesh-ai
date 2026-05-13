import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { detectSyncGaps, createSyncActions, executePendingSyncActions } from '@/lib/sync-engine';

/**
 * POST: Execute sync — detect gaps, create actions, and execute them.
 * Body: { mode: 'all' | 'selected', eventIds?: string[] }
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.status(400).json({ error: 'No customer account' });

  const { mode = 'all', eventIds } = req.body;

  // Detect gaps
  let suggestions = await detectSyncGaps(user.customerId);

  // Filter if specific events selected
  if (mode === 'selected' && eventIds?.length) {
    suggestions = suggestions.filter(s => eventIds.includes(s.sourceEventId));
  }

  // Create sync actions
  const actionsCreated = await createSyncActions(user.customerId, suggestions);

  // Execute pending actions
  const result = await executePendingSyncActions(user.customerId);

  return res.status(200).json({
    suggestionsFound: suggestions.length,
    actionsCreated,
    ...result,
  });
}
