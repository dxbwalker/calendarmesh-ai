# CalendarMesh AI — Demo Script

## Prerequisites

1. PostgreSQL running with `DATABASE_URL` configured
2. Google OAuth credentials (for real calendar connection)
3. Microsoft OAuth credentials (for Outlook/Hotmail)
4. Stripe keys (for subscription demo)
5. Database seeded: `npm run db:seed`

## Demo Flow (5 minutes)

### Act 1: Admin Onboarding (1 min)

1. **Sign in as admin** (admin@calendarmesh.ai)
2. Navigate to **Admin Dashboard**
3. Click **"+ Create Customer"**
4. Enter: Name = "Founder Demo Ltd", Email = "founder@demo.com", Plan = "Founder"
5. Show customer appears in list with "trial" status

**Say:** "As an admin, I can onboard customers, assign plans, and monitor their sync health from one dashboard."

---

### Act 2: Connect Real Calendars (1.5 min)

1. **Sign in as customer** (founder@demo.com)
2. Navigate to **Connections**
3. Click **"Connect"** on Google Calendar → OAuth flow → select account 1
4. Click **"Connect"** again → OAuth flow → select account 2 (different Google account)
5. Click **"Connect"** on Outlook → Microsoft OAuth → sign in with Hotmail
6. Click **"Connect"** on Yahoo → Enter Yahoo email + app password
7. Click **"Connect"** on iCloud → Enter Apple ID + app-specific password
8. Show all 5 connections with green "connected" badges

**Say:** "Five calendars connected in under a minute. Google supports multiple accounts. Yahoo and iCloud use app-specific passwords via CalDAV."

---

### Act 3: Sync & Detect Gaps (1 min)

1. Click **"🔄 Sync Now"** on Dashboard
2. Navigate to **Sync** page
3. Show sync suggestions:
   - "Investor Call exists in Google 1 but does not block Hotmail, Yahoo, and iCloud"
   - "Board Meeting exists in Outlook but does not block Google 1, Google 2, Yahoo"
4. Point out the amber warnings and provider badges

**Say:** "CalendarMesh detected 8 events that aren't blocking time in other calendars. Any of these could cause a double-booking."

---

### Act 4: Sync All Safely (30 sec)

1. Click **"🔄 Sync All Safely"**
2. Show success message: "✓ Sync complete: 12 mirror blocks created"
3. Navigate to **Calendar** view
4. Point out gray dashed mirror blocks alongside real events

**Say:** "One click. 12 mirror busy blocks created across all providers. Each shows only 'Busy — Synced by CalendarMesh'. No private details shared."

---

### Act 5: AI Time Coach (1 min)

1. Navigate to **AI Coach**
2. Click **"✨ Generate Recommendations"**
3. Show 6 recommendations:
   - 🧠 Deep Work Block (Tuesday 8 AM, 2 hours)
   - 💪 Workout (Wednesday 7 AM, 45 min)
   - 📚 Reading (Thursday 12 PM, 30 min)
   - 😴 Wind-Down (nightly 9 PM, 1 hour)
   - 👨‍👩‍👧‍👦 Family Dinner (Wednesday 6 PM, 90 min)
   - 🧘 Recovery Buffer (Monday 4 PM, 15 min)
4. Click **"Accept"** on Deep Work, Fitness, and Family
5. Show "✓ Applied to Calendar" section

**Say:** "The AI found gaps in my real schedule and recommended blocks for balance. Accepted blocks are created in my primary calendar AND mirrored to all others."

---

### Act 6: Subscription (30 sec)

1. Navigate to **Subscription**
2. Show current plan (Founder)
3. Click **"Manage Subscription"** → Stripe Customer Portal opens
4. Show plan details and billing management

**Say:** "Customers manage their own billing through Stripe. Upgrade, downgrade, cancel — all self-service."

---

## Key Points to Emphasize

- **Real connectors**: Google Calendar API, Microsoft Graph, CalDAV for Yahoo/iCloud
- **Privacy-safe**: Mirror blocks never expose event details
- **No sync loops**: syncGroupId prevents infinite mirroring
- **AI uses real data**: Recommendations based on actual calendar gaps
- **SaaS-ready**: Admin dashboard, Stripe billing, plan limits
- **Multi-account**: Two Google accounts connected simultaneously
