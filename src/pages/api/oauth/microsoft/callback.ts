import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET: Microsoft OAuth callback — exchange code for tokens and store connection.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.redirect('/auth/signin');

  const { code, error } = req.query;
  if (error || !code) {
    return res.redirect('/connections?error=ms_oauth_denied');
  }

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.redirect('/connections?error=no_customer');

  try {
    const tenantId = process.env.MICROSOFT_TENANT_ID || 'common';

    const tokenRes = await fetch(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: code as string,
          client_id: process.env.MICROSOFT_CLIENT_ID || '',
          client_secret: process.env.MICROSOFT_CLIENT_SECRET || '',
          redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/microsoft/callback`,
          grant_type: 'authorization_code',
          scope: 'https://graph.microsoft.com/Calendars.ReadWrite offline_access openid email profile',
        }),
      }
    );

    if (!tokenRes.ok) {
      return res.redirect('/connections?error=ms_token_exchange_failed');
    }

    const tokens = await tokenRes.json();

    // Get user profile
    const profileRes = await fetch('https://graph.microsoft.com/v1.0/me', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await profileRes.json();
    const email = profile.mail || profile.userPrincipalName || '';

    // Store connection
    const existing = await prisma.calendarConnection.findFirst({
      where: { customerId: user.customerId, provider: 'microsoft', accountEmail: email },
    });

    if (existing) {
      await prisma.calendarConnection.update({
        where: { id: existing.id },
        data: {
          accessTokenEncrypted: tokens.access_token,
          refreshTokenEncrypted: tokens.refresh_token || existing.refreshTokenEncrypted,
          status: 'connected',
          lastError: null,
        },
      });
    } else {
      await prisma.calendarConnection.create({
        data: {
          customerId: user.customerId,
          userId,
          provider: 'microsoft',
          accountEmail: email,
          displayName: profile.displayName || email,
          accessTokenEncrypted: tokens.access_token,
          refreshTokenEncrypted: tokens.refresh_token,
          status: 'connected',
        },
      });
    }

    return res.redirect('/connections?success=microsoft');
  } catch {
    return res.redirect('/connections?error=ms_unknown');
  }
}
