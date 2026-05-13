import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';

/**
 * POST: Create a Stripe Customer Portal session.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { customer: true } });
  if (!user?.customer?.stripeCustomerId) {
    return res.status(400).json({ error: 'No Stripe customer found' });
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: user.customer.stripeCustomerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription`,
  });

  return res.status(200).json({ url: portalSession.url });
}
