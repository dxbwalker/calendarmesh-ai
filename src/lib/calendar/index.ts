import { CalendarProvider } from '@prisma/client';
import { CalendarConnector } from './types';
import { GoogleCalendarConnector } from './google';
import { MicrosoftCalendarConnector } from './microsoft';
import { CalDAVConnector } from './caldav';

export * from './types';

const connectors: Record<CalendarProvider, CalendarConnector> = {
  google: new GoogleCalendarConnector(),
  microsoft: new MicrosoftCalendarConnector(),
  yahoo: new CalDAVConnector('yahoo'),
  icloud: new CalDAVConnector('icloud'),
};

export function getConnector(provider: CalendarProvider): CalendarConnector {
  return connectors[provider];
}

export function getAllConnectors(): CalendarConnector[] {
  return Object.values(connectors);
}
