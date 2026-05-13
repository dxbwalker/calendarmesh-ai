# 📅 CalendarMesh AI

**Cross-provider calendar synchronisation and AI time-protection SaaS.**

CalendarMesh AI connects multiple calendar providers (Google, Outlook, Yahoo, iCloud), detects unsynced availability, creates privacy-safe mirror busy blocks, and uses AI to recommend wellness time blocks.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Fill in DATABASE_URL, GOOGLE_CLIENT_ID/SECRET, etc.

# 3. Set up database
npx prisma db push
npm run db:seed

# 4. Run development server
npm run dev
```

Open http://localhost:3001

## Architecture

```
src/
├── components/
│   ├── layout/AppShell.tsx      # Main app layout with sidebar nav
│   └── ui/                      # shadcn/ui components (Button, Card, Badge)
├── lib/
│   ├── auth.ts                  # NextAuth configuration
│   ├── prisma.ts                # Prisma client singleton
│   ├── stripe.ts                # Stripe client + plan definitions
│   ├── utils.ts                 # cn() utility
│   ├── sync-engine.ts           # Core sync logic (detect gaps, create mirrors)
│   ├── ai-recommender.ts        # AI recommendation engine
│   └── calendar/
│       ├── types.ts             # CalendarConnector interface
│       ├── index.ts             # Connector factory
│       ├── google.ts            # Google Calendar API v3 connector
│       ├── microsoft.ts         # Microsoft Graph connector
│       └── caldav.ts            # CalDAV connector (Yahoo + iCloud)
├── pages/
│   ├── index.tsx                # Landing page
│   ├── auth/signin.tsx          # Sign-in page
│   ├── dashboard.tsx            # Customer dashboard
│   ├── connections.tsx          # Calendar connection management
│   ├── calendar.tsx             # Unified calendar view
│   ├── sync.tsx                 # Sync suggestions + execute
│   ├── ai-coach.tsx             # AI time coach
│   ├── subscription.tsx         # Subscription management
│   ├── admin/index.tsx          # Admin interface
│   └── api/
│       ├── auth/[...nextauth].ts
│       ├── connections/         # CRUD for calendar connections
│       ├── oauth/               # OAuth flows (Google, Microsoft)
│       ├── events/              # Event listing
│       ├── sync/                # Sync fetch, suggestions, execute
│       ├── ai/                  # AI recommend + accept
│       ├── billing/             # Stripe checkout + portal
│       ├── webhooks/stripe.ts   # Stripe webhook handler
│       └── admin/               # Admin APIs
└── styles/globals.css           # Tailwind + CSS variables
```

## Calendar Connectors

### Google Calendar
- OAuth2 with `select_account` prompt for multi-account support
- Google Calendar API v3 for event CRUD
- Extended properties for CalendarMesh metadata
- Token refresh via refresh_token

### Microsoft Outlook/Hotmail
- Microsoft Graph OAuth2
- Calendar view API for event fetching
- Categories for marking CalendarMesh blocks
- Supports personal Microsoft accounts (Hotmail, Outlook.com)

### Yahoo Calendar (CalDAV)
- Standard CalDAV protocol
- User provides Yahoo email + app password
- REPORT queries with time-range filter
- VEVENT creation with X-CALENDARMESH custom fields

### iCloud Calendar (CalDAV)
- Standard CalDAV protocol
- User provides Apple ID + app-specific password
- Principal discovery for calendar URL
- VEVENT creation with X-CALENDARMESH custom fields

## Sync Rules

1. Default to privacy-safe sync (busy-only)
2. Mirror blocks titled: "Busy — Synced by CalendarMesh"
3. Never copy event details unless full sync enabled
4. Every mirror stores: sourceProvider, sourceEventId, syncGroupId
5. Never create mirrors back into source calendar
6. Never create sync loops (syncGroupId tracking)
7. No duplicate mirror blocks
8. Source event changes → update mirror
9. Source event deleted → mark mirror for deletion
10. MVP syncs next 7 days only

## Stripe Integration

Plans:
- **Free**: 2 connections, manual sync, 5 AI recs/week
- **Founder** ($19/mo): 5 connections, hourly sync, unlimited AI
- **Team** ($49/mo): 15 connections, 15-min sync, multi-user, admin

Stripe Checkout for subscription start, Customer Portal for management.
Webhook handles: checkout.session.completed, subscription.updated, subscription.deleted.

## Environment Variables

See `.env.example` for all required variables.

Key ones:
- `DATABASE_URL` — PostgreSQL connection string
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth
- `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET` — Microsoft OAuth
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` — Stripe billing
- `OPENAI_API_KEY` — AI recommendations (optional, uses deterministic fallback)

## Demo Flow

1. Sign in (Google OAuth or seed user)
2. Connect calendars (Google x2, Outlook, Yahoo, iCloud)
3. Sync events from all providers
4. View unified calendar with color-coded events
5. See sync suggestions (events missing in other calendars)
6. Click "Sync All Safely" → mirror busy blocks created
7. Open AI Coach → generate recommendations
8. Accept fitness, deep work, family blocks
9. View final protected week
10. Admin: create customer, view sync health
11. Subscription: open Stripe Customer Portal
