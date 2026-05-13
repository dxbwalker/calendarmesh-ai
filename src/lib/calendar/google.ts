import { CalendarProvider } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CalendarConnector, NormalizedEvent, CreateEventParams, CALENDARMESH_MARKER } from './types';
import crypto from 'crypto';

/**
 * Google Calendar connector using Google Calendar API v3.
 * Supports multiple Google accounts per user via separate CalendarConnection records.
 */
export class GoogleCalendarConnector implements CalendarConnector {
  provider: CalendarProvider = 'google';

  private async getAccessToken(connectionId: string): Promise<string> {
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    if (!connection.accessTokenEncrypted) {
      throw new Error('No access token stored for this connection');
    }

    // In production, decrypt and check expiry, refresh if needed
    // For MVP, we store tokens directly (should be encrypted in prod)
    const token = connection.accessTokenEncrypted;

    // Try to refresh if we have a refresh token
    if (connection.refreshTokenEncrypted) {
      try {
        const refreshed = await this.refreshAccessToken(connection.refreshTokenEncrypted);
        if (refreshed) {
          await prisma.calendarConnection.update({
            where: { id: connectionId },
            data: { accessTokenEncrypted: refreshed },
          });
          return refreshed;
        }
      } catch {
        // Fall through to use existing token
      }
    }

    return token;
  }

  private async refreshAccessToken(refreshToken: string): Promise<string | null> {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) return null;

    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.access_token || null;
  }

  async fetchEvents(
    connectionId: string,
    startDate: Date,
    endDate: Date
  ): Promise<NormalizedEvent[]> {
    const token = await this.getAccessToken(connectionId);
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    const calendarId = connection.calendarId || 'primary';
    const url = new URL(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`
    );
    url.searchParams.set('timeMin', startDate.toISOString());
    url.searchParams.set('timeMax', endDate.toISOString());
    url.searchParams.set('singleEvents', 'true');
    url.searchParams.set('orderBy', 'startTime');
    url.searchParams.set('maxResults', '250');

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const err = await res.text();
      await prisma.calendarConnection.update({
        where: { id: connectionId },
        data: { status: 'error', lastError: `Fetch failed: ${res.status} ${err.slice(0, 200)}` },
      });
      throw new Error(`Google Calendar API error: ${res.status}`);
    }

    const data = await res.json();
    const events: NormalizedEvent[] = [];

    for (const item of data.items || []) {
      if (item.status === 'cancelled') continue;

      const start = item.start?.dateTime
        ? new Date(item.start.dateTime)
        : item.start?.date
        ? new Date(item.start.date)
        : null;
      const end = item.end?.dateTime
        ? new Date(item.end.dateTime)
        : item.end?.date
        ? new Date(item.end.date)
        : null;

      if (!start || !end) continue;

      const rawHash = crypto
        .createHash('md5')
        .update(`${item.id}|${item.updated || ''}`)
        .digest('hex');

      events.push({
        providerEventId: item.id,
        title: item.summary || '(No title)',
        start,
        end,
        timezone: item.start?.timeZone || 'UTC',
        allDay: !!item.start?.date,
        status: item.status === 'tentative' ? 'tentative' : 'active',
        rawHash,
      });
    }

    // Update last sync
    await prisma.calendarConnection.update({
      where: { id: connectionId },
      data: { status: 'connected', lastSyncAt: new Date(), lastError: null },
    });

    return events;
  }

  async createEvent(
    connectionId: string,
    params: CreateEventParams
  ): Promise<{ providerEventId: string }> {
    const token = await this.getAccessToken(connectionId);
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    const calendarId = connection.calendarId || 'primary';
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;

    const body: Record<string, unknown> = {
      summary: params.title,
      start: {
        dateTime: params.start.toISOString(),
        timeZone: params.timezone || 'UTC',
      },
      end: {
        dateTime: params.end.toISOString(),
        timeZone: params.timezone || 'UTC',
      },
      transparency: params.busyStatus === 'free' ? 'transparent' : 'opaque',
      description: params.description || '',
    };

    // Store CalendarMesh metadata in extended properties
    if (params.extendedProperties) {
      body.extendedProperties = {
        private: {
          [CALENDARMESH_MARKER]: 'true',
          ...params.extendedProperties,
        },
      };
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Google Calendar create event failed: ${res.status} ${err.slice(0, 200)}`);
    }

    const data = await res.json();
    return { providerEventId: data.id };
  }

  async updateEvent(
    connectionId: string,
    providerEventId: string,
    params: Partial<CreateEventParams>
  ): Promise<void> {
    const token = await this.getAccessToken(connectionId);
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    const calendarId = connection.calendarId || 'primary';
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${providerEventId}`;

    const body: Record<string, unknown> = {};
    if (params.title) body.summary = params.title;
    if (params.start) body.start = { dateTime: params.start.toISOString(), timeZone: params.timezone || 'UTC' };
    if (params.end) body.end = { dateTime: params.end.toISOString(), timeZone: params.timezone || 'UTC' };

    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      throw new Error(`Google Calendar update failed: ${res.status}`);
    }
  }

  async deleteEvent(connectionId: string, providerEventId: string): Promise<void> {
    const token = await this.getAccessToken(connectionId);
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    const calendarId = connection.calendarId || 'primary';
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${providerEventId}`;

    await fetch(url, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async testConnection(connectionId: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken(connectionId);
      const res = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.ok;
    } catch {
      return false;
    }
  }
}
