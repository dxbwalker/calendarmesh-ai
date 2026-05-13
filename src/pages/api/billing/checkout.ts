import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { stripe, PLANS } from '@/lib/stripe';

/**
 * POST: Create a Stripe Checkout session for subscription.
 * Body: { plan: 'founder' | 'team' }
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { customer: true } });
  if (!user?.customer) return res.status(400).json({ error: 'No customer account' });

  const { plan } = req.body as { plan: string };
  if (plan !== 'founder' && plan !== 'team') {
    return res.status(400).json({ error: 'Invalid plan' });
  }

  const planConfig = PLANS[plan as 'founder' | 'team'];
  if (!planConfig.stripePriceId) {
    return res.status(400).json({ error: 'Stripe price not configured for this plan' });
  }

  // Get or create Stripe customer
  let stripeCustomerId = user.customer.stripeCustomerId;
  if (!stripeCustomerId) {
    const stripeCustomer = await stripe.customers.create({
      email: user.email || undefined,
      name: user.customer.name,
      metadata: { customerId: user.customer.id },
    });
    stripeCustomerId = stripeCustomer.id;
    await prisma.customer.update({
      where: { id: user.customer.id },
      data: { stripeCustomerId },
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: stripeCustomerId,
    mode: 'subscription',
    line_items: [{ price: planConfig.stripePriceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription?checkout=cancelled`,
    metadata: { customerId: user.customer.id, plan },
  });

  return res.status(200).json({ url: checkoutSession.url });
}
