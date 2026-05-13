import { prisma } from './prisma';
import { RecommendationType } from '@prisma/client';

interface TimeSlot {
  start: Date;
  end: Date;
  score: number;
  dayOfWeek: number;
  hour: number;
}

interface RecommendationConfig {
  type: RecommendationType;
  title: string;
  durationMinutes: number;
  preferredHours: number[];
  preferredDays: number[]; // 0=Sun, 1=Mon, ...
  explanation: string;
}

const RECOMMENDATION_CONFIGS: RecommendationConfig[] = [
  {
    type: 'deep_work',
    title: '🧠 Deep Work Block',
    durationMinutes: 120,
    preferredHours: [8, 9, 10, 7],
    preferredDays: [1, 2, 3, 4, 5],
    explanation: 'A 2-hour uninterrupted block for your most important creative or strategic work. Morning slots are ideal for cognitive performance.',
  },
  {
    type: 'fitness',
    title: '💪 Workout',
    durationMinutes: 45,
    preferredHours: [7, 6, 17, 18],
    preferredDays: [1, 2, 3, 4, 5],
    explanation: 'A 45-minute exercise session. Morning workouts boost energy and focus for the rest of the day.',
  },
  {
    type: 'reading',
    title: '📚 Reading & Learning',
    durationMinutes: 30,
    preferredHours: [12, 13, 20, 21],
    preferredDays: [1, 2, 3, 4, 5],
    explanation: 'A 30-minute block for reading, learning, or professional development. Lunch breaks and evenings work well.',
  },
  {
    type: 'sleep',
    title: '😴 Wind-Down / Sleep Protection',
    durationMinutes: 60,
    preferredHours: [21, 22],
    preferredDays: [0, 1, 2, 3, 4, 5, 6],
    explanation: 'Protect your sleep by blocking the hour before bed. No screens, no meetings, no work.',
  },
  {
    type: 'family',
    title: '👨‍👩‍👧‍👦 Family Time',
    durationMinutes: 90,
    preferredHours: [18, 19, 17],
    preferredDays: [1, 2, 3, 4, 5],
    explanation: 'Dedicated family time in the evening. Blocking this ensures no work creeps into personal hours.',
  },
  {
    type: 'recovery',
    title: '🧘 Recovery Buffer',
    durationMinutes: 15,
    preferredHours: [12, 13, 14, 15, 16],
    preferredDays: [1, 2, 3, 4, 5],
    explanation: 'A short buffer after intense meetings to decompress, take notes, and reset before the next task.',
  },
];

/**
 * Generate AI recommendations for a customer based on their real calendar data.
 * Uses deterministic slot-finding first, then generates explanations.
 */
export async function generateRecommendations(customerId: string): Promise<number> {
  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);

  // Get all events for the next 7 days
  const events = await prisma.calendarEvent.findMany({
    where: {
      customerId,
      status: 'active',
      start: { gte: now },
      end: { lte: weekEnd },
    },
  });

  // Check what recommendation types already exist (not rejected)
  const existingRecs = await prisma.aiRecommendation.findMany({
    where: {
      customerId,
      status: { in: ['suggested', 'accepted', 'applied'] },
      start: { gte: now },
    },
  });

  const existingTypes = new Set(existingRecs.map(r => r.type));

  // Find available slots
  const availableSlots = findAvailableSlots(events, now, weekEnd);

  let created = 0;

  for (const config of RECOMMENDATION_CONFIGS) {
    // Skip if already has a recommendation of this type
    if (existingTypes.has(config.type)) continue;

    const bestSlot = findBestSlot(availableSlots, config);
    if (!bestSlot) continue;

    // Generate contextual explanation
    const explanation = generateExplanation(config, bestSlot, events);

    await prisma.aiRecommendation.create({
      data: {
        customerId,
        type: config.type,
        title: config.title,
        start: bestSlot.start,
        end: bestSlot.end,
        explanation,
        score: bestSlot.score,
        status: 'suggested',
      },
    });

    // Remove this slot from available (so next recommendations don't overlap)
    const slotIndex = availableSlots.indexOf(bestSlot);
    if (slotIndex > -1) availableSlots.splice(slotIndex, 1);

    created++;
  }

  return created;
}

/**
 * Accept a recommendation and create calendar events.
 */
export async function applyRecommendation(recommendationId: string): Promise<void> {
  const rec = await prisma.aiRecommendation.findUniqueOrThrow({
    where: { id: recommendationId },
    include: { customer: { include: { calendarConnections: true } } },
  });

  if (rec.status !== 'accepted') {
    throw new Error('Recommendation must be accepted before applying');
  }

  const connections = rec.customer.calendarConnections.filter(c => c.status === 'connected');
  if (connections.length === 0) return;

  // Create the AI block in the primary (first) connection
  const primaryConn = connections[0];
  const { getConnector } = await import('./calendar');
  const connector = getConnector(primaryConn.provider);

  const syncGroupId = `ai-${rec.id.slice(0, 8)}`;

  const result = await connector.createEvent(primaryConn.id, {
    title: rec.title,
    start: rec.start,
    end: rec.end,
    timezone: 'UTC',
    busyStatus: 'busy',
    description: rec.explanation,
    extendedProperties: {
      'X-CALENDARMESH': 'true',
      'X-CALENDARMESH-AI': rec.type,
      syncGroupId,
    },
  });

  // Store in database
  await prisma.calendarEvent.create({
    data: {
      customerId: rec.customerId,
      connectionId: primaryConn.id,
      provider: primaryConn.provider,
      providerEventId: result.providerEventId,
      title: rec.title,
      start: rec.start,
      end: rec.end,
      isAiBlock: true,
      syncGroupId,
      visibilityMode: 'busy_only',
    },
  });

  // Create mirror busy blocks in other calendars
  for (const conn of connections.slice(1)) {
    try {
      const mirrorConnector = getConnector(conn.provider);
      const mirrorResult = await mirrorConnector.createEvent(conn.id, {
        title: 'Busy — Synced by CalendarMesh',
        start: rec.start,
        end: rec.end,
        timezone: 'UTC',
        busyStatus: 'busy',
        extendedProperties: {
          'X-CALENDARMESH': 'true',
          syncGroupId,
        },
      });

      await prisma.calendarEvent.create({
        data: {
          customerId: rec.customerId,
          connectionId: conn.id,
          provider: conn.provider,
          providerEventId: mirrorResult.providerEventId,
          title: 'Busy — Synced by CalendarMesh',
          start: rec.start,
          end: rec.end,
          isMirrorBlock: true,
          syncGroupId,
          sourceProvider: primaryConn.provider,
          sourceEventId: result.providerEventId,
          visibilityMode: 'busy_only',
        },
      });
    } catch {
      // Non-critical: mirror creation failure shouldn't block the primary
    }
  }

  // Mark recommendation as applied
  await prisma.aiRecommendation.update({
    where: { id: recommendationId },
    data: { status: 'applied' },
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function findAvailableSlots(
  events: Array<{ start: Date; end: Date }>,
  rangeStart: Date,
  rangeEnd: Date
): TimeSlot[] {
  const slots: TimeSlot[] = [];

  // Generate 30-minute slots for each day
  const current = new Date(rangeStart);
  current.setMinutes(0, 0, 0);

  while (current < rangeEnd) {
    const dayOfWeek = current.getDay();
    const hour = current.getHours();

    // Only consider reasonable hours (6 AM - 10 PM)
    if (hour >= 6 && hour <= 22) {
      const slotStart = new Date(current);
      const slotEnd = new Date(current);
      slotEnd.setMinutes(slotEnd.getMinutes() + 30);

      // Check if slot conflicts with any event
      const hasConflict = events.some(e =>
        slotStart < e.end && e.start < slotEnd
      );

      if (!hasConflict) {
        slots.push({
          start: slotStart,
          end: slotEnd,
          score: scoreSlot(hour, dayOfWeek),
          dayOfWeek,
          hour,
        });
      }
    }

    current.setMinutes(current.getMinutes() + 30);
  }

  return slots;
}

function findBestSlot(slots: TimeSlot[], config: RecommendationConfig): TimeSlot | null {
  const durationSlots = Math.ceil(config.durationMinutes / 30);

  // Find consecutive available slots that match preferences
  let bestRun: TimeSlot | null = null;
  let bestScore = -1;

  for (let i = 0; i <= slots.length - durationSlots; i++) {
    const run = slots.slice(i, i + durationSlots);

    // Check if slots are consecutive (same day, sequential times)
    let isConsecutive = true;
    for (let j = 1; j < run.length; j++) {
      const diff = run[j].start.getTime() - run[j - 1].start.getTime();
      if (diff !== 30 * 60 * 1000) {
        isConsecutive = false;
        break;
      }
    }
    if (!isConsecutive) continue;

    // Check day preference
    const day = run[0].dayOfWeek;
    if (!config.preferredDays.includes(day)) continue;

    // Score based on hour preference
    const hour = run[0].hour;
    const hourIndex = config.preferredHours.indexOf(hour);
    const hourScore = hourIndex >= 0 ? (config.preferredHours.length - hourIndex) * 10 : 1;
    const totalScore = hourScore + run[0].score;

    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestRun = {
        start: run[0].start,
        end: run[run.length - 1].end,
        score: totalScore,
        dayOfWeek: day,
        hour,
      };
    }
  }

  return bestRun;
}

function scoreSlot(hour: number, dayOfWeek: number): number {
  let score = 5;
  // Weekdays slightly preferred
  if (dayOfWeek >= 1 && dayOfWeek <= 5) score += 2;
  // Morning bonus
  if (hour >= 7 && hour <= 10) score += 3;
  // Avoid very early or very late
  if (hour < 7 || hour > 21) score -= 3;
  return score;
}

function generateExplanation(
  config: RecommendationConfig,
  slot: TimeSlot,
  events: Array<{ start: Date; end: Date; title: string }>
): string {
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][slot.dayOfWeek];
  const timeStr = slot.start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  // Find nearby events for context
  const nearbyBefore = events.find(e => {
    const diff = slot.start.getTime() - e.end.getTime();
    return diff > 0 && diff < 2 * 60 * 60 * 1000;
  });

  let context = '';
  if (nearbyBefore) {
    context = ` This slot is right after "${nearbyBefore.title}", giving you a natural transition.`;
  }

  return `${config.explanation} Recommended: ${dayName} at ${timeStr} (${config.durationMinutes} min).${context}`;
}
