import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET: Google OAuth callback — exchange code for tokens and store connection.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) return res.redirect('/auth/signin');

  const { code, error } = req.query;
  if (error || !code) {
    return res.redirect('/connections?error=oauth_denied');
  }

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.customerId) return res.redirect('/connections?error=no_customer');

  try {
    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code as string,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return res.redirect('/connections?error=token_exchange_failed');
    }

    const tokens = await tokenRes.json();

    // Get user info to identify which Google account
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const userInfo = await userInfoRes.json();
    const email = userInfo.email;

    // Store connection
    const existing = await prisma.calendarConnection.findFirst({
      where: { customerId: user.customerId, provider: 'google', accountEmail: email },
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
          provider: 'google',
          accountEmail: email,
          displayName: userInfo.name || email,
          accessTokenEncrypted: tokens.access_token,
          refreshTokenEncrypted: tokens.refresh_token,
          calendarId: 'primary',
          status: 'connected',
        },
      });
    }

    return res.redirect('/connections?success=google');
  } catch {
    return res.redirect('/connections?error=unknown');
  }
}
