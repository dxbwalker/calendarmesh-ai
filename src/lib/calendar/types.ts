import { CalendarProvider } from '@prisma/client';

export interface NormalizedEvent {
  providerEventId: string;
  title: string;
  start: Date;
  end: Date;
  timezone: string;
  allDay: boolean;
  status: 'active' | 'cancelled' | 'tentative';
  rawHash: string;
}

export interface CreateEventParams {
  title: string;
  start: Date;
  end: Date;
  timezone?: string;
  description?: string;
  busyStatus?: 'busy' | 'free' | 'tentative';
  extendedProperties?: Record<string, string>;
}

export interface CalendarConnector {
  provider: CalendarProvider;
  
  /** Fetch events for a date range from the remote calendar */
  fetchEvents(
    connectionId: string,
    startDate: Date,
    endDate: Date
  ): Promise<NormalizedEvent[]>;

  /** Create an event (mirror block or AI block) in the remote calendar */
  createEvent(
    connectionId: string,
    params: CreateEventParams
  ): Promise<{ providerEventId: string }>;

  /** Update an existing event */
  updateEvent(
    connectionId: string,
    providerEventId: string,
    params: Partial<CreateEventParams>
  ): Promise<void>;

  /** Delete an event */
  deleteEvent(
    connectionId: string,
    providerEventId: string
  ): Promise<void>;

  /** Test if the connection credentials are still valid */
  testConnection(connectionId: string): Promise<boolean>;
}

export const MIRROR_BLOCK_TITLE = 'Busy — Synced by CalendarMesh';
export const CALENDARMESH_MARKER = 'X-CALENDARMESH';
