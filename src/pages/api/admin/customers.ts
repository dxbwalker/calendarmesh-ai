import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * Admin: List customers, create customer, update customer.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

  const role = (session.user as { role?: string }).role;
  if (role !== 'admin') return res.status(403).json({ error: 'Admin access required' });

  if (req.method === 'GET') {
    const customers = await prisma.customer.findMany({
      include: {
        users: { select: { id: true, email: true, role: true } },
        calendarConnections: { select: { id: true, provider: true, status: true, lastSyncAt: true, lastError: true } },
        subscription: true,
        _count: { select: { calendarEvents: true, syncActions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ customers });
  }

  if (req.method === 'POST') {
    const { name, ownerEmail, plan = 'free' } = req.body;
    if (!name) return res.status(400).json({ error: 'Missing name' });

    const customer = await prisma.customer.create({
      data: { name, plan },
    });

    // If owner email provided, create or link user
    if (ownerEmail) {
      const existingUser = await prisma.user.findUnique({ where: { email: ownerEmail } });
      if (existingUser) {
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { customerId: customer.id, role: 'customer_owner' },
        });
      } else {
        await prisma.user.create({
          data: {
            email: ownerEmail,
            customerId: customer.id,
            role: 'customer_owner',
          },
        });
      }
    }

    return res.status(201).json({ customer });
  }

  if (req.method === 'PATCH') {
    const { customerId, status, plan } = req.body;
    if (!customerId) return res.status(400).json({ error: 'Missing customerId' });

    const data: Record<string, unknown> = {};
    if (status) data.status = status;
    if (plan) data.plan = plan;

    const customer = await prisma.customer.update({
      where: { id: customerId },
      data,
    });

    return res.status(200).json({ customer });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
