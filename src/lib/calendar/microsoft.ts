import { CalendarProvider } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CalendarConnector, NormalizedEvent, CreateEventParams, CALENDARMESH_MARKER } from './types';
import crypto from 'crypto';

/**
 * Microsoft Graph connector for Outlook/Hotmail calendars.
 * Uses OAuth2 with Microsoft identity platform.
 */
export class MicrosoftCalendarConnector implements CalendarConnector {
  provider: CalendarProvider = 'microsoft';

  private async getAccessToken(connectionId: string): Promise<string> {
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    if (!connection.accessTokenEncrypted) {
      throw new Error('No access token for Microsoft connection');
    }

    // Try refresh
    if (connection.refreshTokenEncrypted) {
      try {
        const refreshed = await this.refreshAccessToken(connection.refreshTokenEncrypted);
        if (refreshed) {
          await prisma.calendarConnection.update({
            where: { id: connectionId },
            data: { accessTokenEncrypted: refreshed.accessToken, refreshTokenEncrypted: refreshed.refreshToken },
          });
          return refreshed.accessToken;
        }
      } catch {
        // Fall through
      }
    }

    return connection.accessTokenEncrypted;
  }

  private async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string } | null> {
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
    const tenantId = process.env.MICROSOFT_TENANT_ID || 'common';
    if (!clientId || !clientSecret) return null;

    const res = await fetch(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
          scope: 'https://graph.microsoft.com/Calendars.ReadWrite offline_access',
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
    };
  }

  async fetchEvents(connectionId: string, startDate: Date, endDate: Date): Promise<NormalizedEvent[]> {
    const token = await this.getAccessToken(connectionId);

    const url = new URL('https://graph.microsoft.com/v1.0/me/calendarview');
    url.searchParams.set('startDateTime', startDate.toISOString());
    url.searchParams.set('endDateTime', endDate.toISOString());
    url.searchParams.set('$top', '250');
    url.searchParams.set('$select', 'id,subject,start,end,isAllDay,showAs,lastModifiedDateTime');

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
        Prefer: 'outlook.timezone="UTC"',
      },
    });

    if (!res.ok) {
      const err = await res.text();
      await prisma.calendarConnection.update({
        where: { id: connectionId },
        data: { status: 'error', lastError: `MS Graph fetch failed: ${res.status} ${err.slice(0, 200)}` },
      });
      throw new Error(`Microsoft Graph API error: ${res.status}`);
    }

    const data = await res.json();
    const events: NormalizedEvent[] = [];

    for (const item of data.value || []) {
      const start = new Date(item.start?.dateTime + 'Z');
      const end = new Date(item.end?.dateTime + 'Z');

      const rawHash = crypto
        .createHash('md5')
        .update(`${item.id}|${item.lastModifiedDateTime || ''}`)
        .digest('hex');

      events.push({
        providerEventId: item.id,
        title: item.subject || '(No title)',
        start,
        end,
        timezone: item.start?.timeZone || 'UTC',
        allDay: item.isAllDay || false,
        status: item.showAs === 'tentative' ? 'tentative' : 'active',
        rawHash,
      });
    }

    await prisma.calendarConnection.update({
      where: { id: connectionId },
      data: { status: 'connected', lastSyncAt: new Date(), lastError: null },
    });

    return events;
  }

  async createEvent(connectionId: string, params: CreateEventParams): Promise<{ providerEventId: string }> {
    const token = await this.getAccessToken(connectionId);

    const body: Record<string, unknown> = {
      subject: params.title,
      start: {
        dateTime: params.start.toISOString().replace('Z', ''),
        timeZone: params.timezone || 'UTC',
      },
      end: {
        dateTime: params.end.toISOString().replace('Z', ''),
        timeZone: params.timezone || 'UTC',
      },
      showAs: params.busyStatus === 'free' ? 'free' : 'busy',
      body: {
        contentType: 'text',
        content: params.description || '',
      },
      // Use categories to mark CalendarMesh blocks
      categories: params.extendedProperties?.[CALENDARMESH_MARKER] ? ['CalendarMesh'] : [],
    };

    const res = await fetch('https://graph.microsoft.com/v1.0/me/events', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`MS Graph create event failed: ${res.status} ${err.slice(0, 200)}`);
    }

    const data = await res.json();
    return { providerEventId: data.id };
  }

  async updateEvent(connectionId: string, providerEventId: string, params: Partial<CreateEventParams>): Promise<void> {
    const token = await this.getAccessToken(connectionId);

    const body: Record<string, unknown> = {};
    if (params.title) body.subject = params.title;
    if (params.start) body.start = { dateTime: params.start.toISOString().replace('Z', ''), timeZone: params.timezone || 'UTC' };
    if (params.end) body.end = { dateTime: params.end.toISOString().replace('Z', ''), timeZone: params.timezone || 'UTC' };

    await fetch(`https://graph.microsoft.com/v1.0/me/events/${providerEventId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  }

  async deleteEvent(connectionId: string, providerEventId: string): Promise<void> {
    const token = await this.getAccessToken(connectionId);
    await fetch(`https://graph.microsoft.com/v1.0/me/events/${providerEventId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async testConnection(connectionId: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken(connectionId);
      const res = await fetch('https://graph.microsoft.com/v1.0/me/calendar', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
