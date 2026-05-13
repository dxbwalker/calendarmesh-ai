import { CalendarProvider } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CalendarConnector, NormalizedEvent, CreateEventParams, CALENDARMESH_MARKER, MIRROR_BLOCK_TITLE } from './types';
import crypto from 'crypto';

/**
 * CalDAV connector for Yahoo and iCloud calendars.
 * Uses standard CalDAV protocol with REPORT queries.
 */
export class CalDAVConnector implements CalendarConnector {
  provider: CalendarProvider;

  constructor(provider: 'yahoo' | 'icloud') {
    this.provider = provider;
  }

  private async getCredentials(connectionId: string) {
    const connection = await prisma.calendarConnection.findUniqueOrThrow({
      where: { id: connectionId },
    });

    const email = connection.accountEmail;
    const password = connection.appSpecificPasswordEncrypted || '';
    const caldavUrl = connection.caldavUrl || this.getDefaultUrl();

    return { email, password, caldavUrl, connection };
  }

  private getDefaultUrl(): string {
    if (this.provider === 'yahoo') {
      return 'https://caldav.calendar.yahoo.com/dav/';
    }
    return 'https://caldav.icloud.com/';
  }

  private buildAuthHeader(email: string, password: string): string {
    return 'Basic ' + Buffer.from(`${email}:${password}`).toString('base64');
  }

  async fetchEvents(connectionId: string, startDate: Date, endDate: Date): Promise<NormalizedEvent[]> {
    const { email, password, caldavUrl, connection } = await this.getCredentials(connectionId);

    // CalDAV REPORT request with time-range filter
    const reportBody = `<?xml version="1.0" encoding="utf-8" ?>
<C:calendar-query xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
  <D:prop>
    <D:getetag/>
    <C:calendar-data/>
  </D:prop>
  <C:filter>
    <C:comp-filter name="VCALENDAR">
      <C:comp-filter name="VEVENT">
        <C:time-range start="${formatCalDAVDate(startDate)}" end="${formatCalDAVDate(endDate)}"/>
      </C:comp-filter>
    </C:comp-filter>
  </C:filter>
</C:calendar-query>`;

    // Discover the calendar URL first
    const calendarUrl = await this.discoverCalendarUrl(email, password, caldavUrl);

    const res = await fetch(calendarUrl, {
      method: 'REPORT',
      headers: {
        Authorization: this.buildAuthHeader(email, password),
        'Content-Type': 'application/xml; charset=utf-8',
        Depth: '1',
      },
      body: reportBody,
    });

    if (!res.ok) {
      const err = await res.text();
      await prisma.calendarConnection.update({
        where: { id: connectionId },
        data: { status: 'error', lastError: `CalDAV REPORT failed: ${res.status} ${err.slice(0, 200)}` },
      });
      throw new Error(`CalDAV error (${this.provider}): ${res.status}`);
    }

    const xml = await res.text();
    const events = this.parseCalDAVResponse(xml);

    await prisma.calendarConnection.update({
      where: { id: connectionId },
      data: { status: 'connected', lastSyncAt: new Date(), lastError: null },
    });

    return events;
  }

  private async discoverCalendarUrl(email: string, password: string, baseUrl: string): Promise<string> {
    // Try principal discovery
    const propfindBody = `<?xml version="1.0" encoding="utf-8" ?>
<D:propfind xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
  <D:prop>
    <C:calendar-home-set/>
  </D:prop>
</D:propfind>`;

    try {
      // For iCloud, the URL pattern is: https://caldav.icloud.com/{dsid}/calendars/
      // For Yahoo: https://caldav.calendar.yahoo.com/dav/{email}/Calendar/
      if (this.provider === 'yahoo') {
        return `${baseUrl}${email}/Calendar/`;
      }

      // iCloud: try PROPFIND on the base URL
      const res = await fetch(baseUrl, {
        method: 'PROPFIND',
        headers: {
          Authorization: this.buildAuthHeader(email, password),
          'Content-Type': 'application/xml; charset=utf-8',
          Depth: '0',
        },
        body: propfindBody,
      });

      if (res.ok) {
        const xml = await res.text();
        // Parse calendar-home-set from response
        const homeMatch = xml.match(/<[^>]*calendar-home-set[^>]*>[\s\S]*?<[^>]*href[^>]*>([^<]+)/i);
        if (homeMatch) {
          const homePath = homeMatch[1];
          const url = new URL(homePath, baseUrl);
          return url.toString();
        }
      }

      // Fallback: use base URL directly
      return baseUrl;
    } catch {
      return baseUrl;
    }
  }

  private parseCalDAVResponse(xml: string): NormalizedEvent[] {
    const events: NormalizedEvent[] = [];

    // Extract calendar-data elements containing iCal data
    const calDataRegex = /<[^>]*calendar-data[^>]*>([\s\S]*?)<\/[^>]*calendar-data>/gi;
    let match;

    while ((match = calDataRegex.exec(xml)) !== null) {
      const icalData = match[1]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&#13;/g, '\r');

      const parsed = this.parseICalEvent(icalData);
      if (parsed) {
        events.push(parsed);
      }
    }

    return events;
  }

  private parseICalEvent(icalData: string): NormalizedEvent | null {
    try {
      // Simple iCal parser for VEVENT
      const uidMatch = icalData.match(/UID:(.+)/);
      const summaryMatch = icalData.match(/SUMMARY:(.+)/);
      const dtStartMatch = icalData.match(/DTSTART[^:]*:(.+)/);
      const dtEndMatch = icalData.match(/DTEND[^:]*:(.+)/);
      const statusMatch = icalData.match(/STATUS:(.+)/);

      if (!dtStartMatch || !dtEndMatch) return null;

      const uid = uidMatch?.[1]?.trim() || crypto.randomUUID();
      const title = summaryMatch?.[1]?.trim() || '(No title)';
      const start = parseICalDate(dtStartMatch[1].trim());
      const end = parseICalDate(dtEndMatch[1].trim());
      const status = statusMatch?.[1]?.trim().toLowerCase();

      if (!start || !end) return null;

      const rawHash = crypto
        .createHash('md5')
        .update(`${uid}|${icalData.length}`)
        .digest('hex');

      return {
        providerEventId: uid,
        title,
        start,
        end,
        timezone: 'UTC',
        allDay: dtStartMatch[0].includes('VALUE=DATE'),
        status: status === 'tentative' ? 'tentative' : status === 'cancelled' ? 'cancelled' : 'active',
        rawHash,
      };
    } catch {
      return null;
    }
  }

  async createEvent(connectionId: string, params: CreateEventParams): Promise<{ providerEventId: string }> {
    const { email, password, caldavUrl } = await this.getCredentials(connectionId);
    const calendarUrl = this.provider === 'yahoo'
      ? `${caldavUrl}${email}/Calendar/`
      : caldavUrl;

    const uid = crypto.randomUUID();
    const eventUrl = `${calendarUrl}${uid}.ics`;

    const vevent = buildVEvent({
      uid,
      title: params.title,
      start: params.start,
      end: params.end,
      description: params.description,
      extendedProperties: params.extendedProperties,
    });

    const res = await fetch(eventUrl, {
      method: 'PUT',
      headers: {
        Authorization: this.buildAuthHeader(email, password),
        'Content-Type': 'text/calendar; charset=utf-8',
        'If-None-Match': '*',
      },
      body: vevent,
    });

    if (!res.ok && res.status !== 201 && res.status !== 204) {
      const err = await res.text();
      throw new Error(`CalDAV PUT failed (${this.provider}): ${res.status} ${err.slice(0, 200)}`);
    }

    return { providerEventId: uid };
  }

  async updateEvent(connectionId: string, providerEventId: string, params: Partial<CreateEventParams>): Promise<void> {
    // For CalDAV, update = PUT with same UID
    if (params.title && params.start && params.end) {
      const { email, password, caldavUrl } = await this.getCredentials(connectionId);
      const calendarUrl = this.provider === 'yahoo'
        ? `${caldavUrl}${email}/Calendar/`
        : caldavUrl;

      const eventUrl = `${calendarUrl}${providerEventId}.ics`;
      const vevent = buildVEvent({
        uid: providerEventId,
        title: params.title,
        start: params.start,
        end: params.end,
        description: params.description,
      });

      await fetch(eventUrl, {
        method: 'PUT',
        headers: {
          Authorization: this.buildAuthHeader(email, password),
          'Content-Type': 'text/calendar; charset=utf-8',
        },
        body: vevent,
      });
    }
  }

  async deleteEvent(connectionId: string, providerEventId: string): Promise<void> {
    const { email, password, caldavUrl } = await this.getCredentials(connectionId);
    const calendarUrl = this.provider === 'yahoo'
      ? `${caldavUrl}${email}/Calendar/`
      : caldavUrl;

    const eventUrl = `${calendarUrl}${providerEventId}.ics`;

    await fetch(eventUrl, {
      method: 'DELETE',
      headers: {
        Authorization: this.buildAuthHeader(email, password),
      },
    });
  }

  async testConnection(connectionId: string): Promise<boolean> {
    try {
      const { email, password, caldavUrl } = await this.getCredentials(connectionId);

      const res = await fetch(caldavUrl, {
        method: 'PROPFIND',
        headers: {
          Authorization: this.buildAuthHeader(email, password),
          'Content-Type': 'application/xml; charset=utf-8',
          Depth: '0',
        },
        body: `<?xml version="1.0" encoding="utf-8" ?><D:propfind xmlns:D="DAV:"><D:prop><D:resourcetype/></D:prop></D:propfind>`,
      });

      return res.status === 207 || res.ok;
    } catch {
      return false;
    }
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatCalDAVDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function parseICalDate(str: string): Date | null {
  try {
    // Handle formats: 20240101T120000Z, 20240101T120000, 20240101
    const cleaned = str.replace(/\r?\n/g, '').trim();
    if (cleaned.length === 8) {
      // Date only: YYYYMMDD
      return new Date(`${cleaned.slice(0, 4)}-${cleaned.slice(4, 6)}-${cleaned.slice(6, 8)}`);
    }
    // DateTime: YYYYMMDDTHHmmss or YYYYMMDDTHHmmssZ
    const y = cleaned.slice(0, 4);
    const m = cleaned.slice(4, 6);
    const d = cleaned.slice(6, 8);
    const h = cleaned.slice(9, 11);
    const min = cleaned.slice(11, 13);
    const s = cleaned.slice(13, 15);
    const isUtc = cleaned.endsWith('Z');
    const dateStr = `${y}-${m}-${d}T${h}:${min}:${s}${isUtc ? 'Z' : ''}`;
    return new Date(dateStr);
  } catch {
    return null;
  }
}

function buildVEvent(params: {
  uid: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  extendedProperties?: Record<string, string>;
}): string {
  const now = formatCalDAVDate(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CalendarMesh AI//EN',
    'BEGIN:VEVENT',
    `UID:${params.uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${formatCalDAVDate(params.start)}`,
    `DTEND:${formatCalDAVDate(params.end)}`,
    `SUMMARY:${params.title}`,
    `DESCRIPTION:${params.description || ''}`,
    `X-CALENDARMESH:true`,
  ];

  if (params.extendedProperties) {
    for (const [key, value] of Object.entries(params.extendedProperties)) {
      lines.push(`X-CALENDARMESH-${key.toUpperCase()}:${value}`);
    }
  }

  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\r\n');
}
