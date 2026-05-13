import { prisma } from './prisma';
import { getConnector, MIRROR_BLOCK_TITLE, CALENDARMESH_MARKER } from './calendar';
import { CalendarProvider } from '@prisma/client';
import crypto from 'crypto';

/**
 * Core sync engine for CalendarMesh AI.
 * 
 * Rules:
 * 1. Default to privacy-safe sync (busy-only)
 * 2. Never create mirror blocks back into the source calendar
 * 3. Never create sync loops (check syncGroupId)
 * 4. Do not duplicate mirror blocks
 * 5. If source event changes, update mirror
 * 6. If source event deleted, mark mirror for deletion
 * 7. Sync next 7 days only (MVP)
 */

export interface SyncSuggestion {
  sourceEventId: string;
  sourceTitle: string;
  sourceProvider: CalendarProvider;
  sourceConnectionId: string;
  sourceStart: Date;
  sourceEnd: Date;
  missingInConnections: Array<{
    connectionId: string;
    provider: CalendarProvider;
    accountEmail: string;
  }>;
}

/**
 * Fetch events from all connected calendars for a customer and store them.
 */
export async function syncAllCalendars(customerId: string): Promise<{ fetched: number; errors: string[] }> {
  const connections = await prisma.calendarConnection.findMany({
    where: { customerId, status: { not: 'disconnected' } },
  });

  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);

  let totalFetched = 0;
  const errors: string[] = [];

  for (const conn of connections) {
    try {
      const connector = getConnector(conn.provider);
      const events = await connector.fetchEvents(conn.id, now, weekEnd);

      // Upsert events into database
      for (const event of events) {
        await prisma.calendarEvent.upsert({
          where: {
            // Use composite lookup
            id: await findEventId(conn.id, event.providerEventId) || crypto.randomUUID(),
          },
          create: {
            customerId,
            connectionId: conn.id,
            provider: conn.provider,
            providerEventId: event.providerEventId,
            title: event.title,
            start: event.start,
            end: event.end,
            timezone: event.timezone,
            allDay: event.allDay,
            status: event.status,
            rawHash: event.rawHash,
          },
          update: {
            title: event.title,
            start: event.start,
            end: event.end,
            timezone: event.timezone,
            status: event.status,
            rawHash: event.rawHash,
          },
        });
      }

      totalFetched += events.length;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      errors.push(`${conn.provider} (${conn.accountEmail}): ${msg}`);
    }
  }

  return { fetched: totalFetched, errors };
}

async function findEventId(connectionId: string, providerEventId: string): Promise<string | undefined> {
  const existing = await prisma.calendarEvent.findFirst({
    where: { connectionId, providerEventId },
    select: { id: true },
  });
  return existing?.id;
}

/**
 * Detect events that exist in one calendar but don't block time in other calendars.
 * Returns sync suggestions.
 */
export async function detectSyncGaps(customerId: string): Promise<SyncSuggestion[]> {
  const connections = await prisma.calendarConnection.findMany({
    where: { customerId, status: 'connected' },
  });

  if (connections.length < 2) return [];

  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);

  // Get all non-mirror, non-AI events for this customer in the next 7 days
  const events = await prisma.calendarEvent.findMany({
    where: {
      customerId,
      isMirrorBlock: false,
      isAiBlock: false,
      status: 'active',
      start: { gte: now },
      end: { lte: weekEnd },
      allDay: false,
    },
    include: { connection: true },
  });

  // Get existing mirror blocks
  const mirrorBlocks = await prisma.calendarEvent.findMany({
    where: {
      customerId,
      isMirrorBlock: true,
      status: 'active',
      start: { gte: now },
    },
  });

  const suggestions: SyncSuggestion[] = [];

  for (const event of events) {
    const missingIn: SyncSuggestion['missingInConnections'] = [];

    for (const conn of connections) {
      // Skip the source connection
      if (conn.id === event.connectionId) continue;

      // Check if this time is already blocked in the target calendar
      const isBlocked = events.some(
        e =>
          e.connectionId === conn.id &&
          hasOverlap(event.start, event.end, e.start, e.end)
      );

      // Check if a mirror block already exists for this event in this connection
      const hasMirror = mirrorBlocks.some(
        m =>
          m.connectionId === conn.id &&
          m.sourceEventId === event.id
      );

      // Check if there's a pending sync action already
      const hasPendingAction = await prisma.syncAction.findFirst({
        where: {
          sourceEventId: event.id,
          targetConnectionId: conn.id,
          status: 'pending',
        },
      });

      if (!isBlocked && !hasMirror && !hasPendingAction) {
        missingIn.push({
          connectionId: conn.id,
          provider: conn.provider,
          accountEmail: conn.accountEmail,
        });
      }
    }

    if (missingIn.length > 0) {
      suggestions.push({
        sourceEventId: event.id,
        sourceTitle: event.title,
        sourceProvider: event.provider,
        sourceConnectionId: event.connectionId,
        sourceStart: event.start,
        sourceEnd: event.end,
        missingInConnections: missingIn,
      });
    }
  }

  return suggestions;
}

/**
 * Create sync actions for all suggestions (or a subset).
 */
export async function createSyncActions(
  customerId: string,
  suggestions: SyncSuggestion[]
): Promise<number> {
  let count = 0;

  for (const suggestion of suggestions) {
    for (const target of suggestion.missingInConnections) {
      await prisma.syncAction.create({
        data: {
          customerId,
          sourceEventId: suggestion.sourceEventId,
          targetConnectionId: target.connectionId,
          actionType: 'create_mirror_block',
          status: 'pending',
        },
      });
      count++;
    }
  }

  return count;
}

/**
 * Execute pending sync actions — create mirror busy blocks in target calendars.
 */
export async function executePendingSyncActions(customerId: string): Promise<{ completed: number; failed: number }> {
  const pendingActions = await prisma.syncAction.findMany({
    where: { customerId, status: 'pending', actionType: 'create_mirror_block' },
    include: { targetConnection: true },
  });

  let completed = 0;
  let failed = 0;

  for (const action of pendingActions) {
    try {
      // Get source event
      const sourceEvent = await prisma.calendarEvent.findUnique({
        where: { id: action.sourceEventId },
      });

      if (!sourceEvent) {
        await prisma.syncAction.update({
          where: { id: action.id },
          data: { status: 'failed', errorMessage: 'Source event not found' },
        });
        failed++;
        continue;
      }

      // Create mirror block in target calendar via connector
      const connector = getConnector(action.targetConnection.provider);
      const syncGroupId = sourceEvent.syncGroupId || `sg-${crypto.randomUUID().slice(0, 8)}`;

      const result = await connector.createEvent(action.targetConnectionId, {
        title: MIRROR_BLOCK_TITLE,
        start: sourceEvent.start,
        end: sourceEvent.end,
        timezone: sourceEvent.timezone,
        busyStatus: 'busy',
        description: 'This time is blocked by CalendarMesh AI to protect your availability.',
        extendedProperties: {
          [CALENDARMESH_MARKER]: 'true',
          syncGroupId,
          sourceEventId: sourceEvent.id,
          sourceProvider: sourceEvent.provider,
        },
      });

      // Store mirror block in our database
      await prisma.calendarEvent.create({
        data: {
          customerId,
          connectionId: action.targetConnectionId,
          provider: action.targetConnection.provider,
          providerEventId: result.providerEventId,
          title: MIRROR_BLOCK_TITLE,
          start: sourceEvent.start,
          end: sourceEvent.end,
          timezone: sourceEvent.timezone,
          isMirrorBlock: true,
          syncGroupId,
          sourceProvider: sourceEvent.provider,
          sourceEventId: sourceEvent.id,
          visibilityMode: 'busy_only',
        },
      });

      // Update source event with syncGroupId if not set
      if (!sourceEvent.syncGroupId) {
        await prisma.calendarEvent.update({
          where: { id: sourceEvent.id },
          data: { syncGroupId },
        });
      }

      // Mark action as completed
      await prisma.syncAction.update({
        where: { id: action.id },
        data: { status: 'completed', completedAt: new Date() },
      });

      completed++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      await prisma.syncAction.update({
        where: { id: action.id },
        data: { status: 'failed', errorMessage: msg.slice(0, 500) },
      });
      failed++;
    }
  }

  return { completed, failed };
}

function hasOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
  return start1 < end2 && start2 < end1;
}
