// AI Time Coach screen — recommendation cards with explanations

function CoachCard({ rec, onAccept, onReject }) {
  const tone = rec.category;
  const icons = {
    fitness: Icons.dumbbell, deep: Icons.brain, reading: Icons.book,
    sleep: Icons.moon, family: Icons.heart, recovery: Icons.coffee,
  };
  const colors = {
    fitness: "oklch(0.65 0.13 145)", deep: "oklch(0.42 0.09 265)",
    reading: "oklch(0.55 0.10 60)", sleep: "oklch(0.48 0.09 295)",
    family: "oklch(0.58 0.13 25)", recovery: "oklch(0.55 0.08 195)",
  };
  return (
    <div className="cm-card" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px" }}>
        <div style={{
          width: 30, height: 30, borderRadius: 9,
          background: `color-mix(in oklab, ${colors[tone]} 10%, white)`,
          color: colors[tone],
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>{icons[tone]}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.005em" }}>{rec.title}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-55)", marginTop: 1 }}>{rec.when} · {rec.duration}</div>
        </div>
        <div className="cm-pill" style={{ background: "var(--accent-soft)", color: "var(--accent-ink)", borderColor: "var(--accent-border)" }}>
          <span style={{ color: "var(--accent)" }}>{Icons.sparkle}</span>
          <span>{rec.confidence}% confidence</span>
        </div>
      </div>

      {/* Mini preview slot */}
      <div style={{ padding: "0 16px" }}>
        <div style={{
          background: "var(--surface-2)",
          border: "1px solid var(--hairline)",
          borderRadius: 10,
          padding: "10px 12px",
          display: "flex", alignItems: "center", gap: 10
        }}>
          <div style={{ flex: 1, position: "relative", height: 38 }}>
            {/* day strip showing where it goes */}
            <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(14, 1fr)", gap: 2 }}>
              {Array.from({ length: 14 }).map((_, i) => (
                <div key={i} style={{ background: "var(--surface)", borderRadius: 2 }}></div>
              ))}
            </div>
            <div style={{ position: "absolute", top: 0, bottom: 0,
              left: `${(rec.slotStart / 14) * 100}%`,
              width: `${(rec.slotDur / 14) * 100}%`,
              background: "linear-gradient(180deg, oklch(0.985 0.018 265), oklch(0.96 0.028 265))",
              border: "1px dashed var(--accent-border)",
              borderRadius: 4,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9.5, color: "var(--accent-ink)", fontWeight: 600
            }}>{rec.duration}</div>
          </div>
          <div style={{ fontSize: 10.5, color: "var(--ink-40)", whiteSpace: "nowrap" }}>{rec.daySlot}</div>
        </div>
      </div>

      {/* Why */}
      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 7 }}>
        <div style={{ fontSize: 10.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Why this slot</div>
        {rec.why.map((w, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <span style={{ width: 14, height: 14, borderRadius: 999, background: "var(--surface-2)", color: "var(--ink-55)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
            <div style={{ fontSize: 12.5, color: "var(--ink-70)", lineHeight: 1.45 }}>{w}</div>
          </div>
        ))}
      </div>

      {/* Sync targets */}
      <div style={{ padding: "0 16px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--ink-55)" }}>
          <span>Will sync to</span>
          {rec.targets.map(t => <Prov key={t} which={t}/>).reduce((a, b, i) => i ? [...a, <span key={"s"+i} style={{ color: "var(--ink-25)" }}>·</span>, b] : [b], [])}
        </div>
      </div>

      {/* Actions */}
      <div style={{ marginTop: "auto", padding: "12px 16px", borderTop: "1px solid var(--hairline)", display: "flex", gap: 8 }}>
        {rec._state === "accepted" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 8, background: "var(--good-soft)", color: "var(--good)", fontSize: 12, fontWeight: 600, width: "100%", justifyContent: "center" }}>
            {Icons.check}<span>Accepted · will sync on apply</span>
          </div>
        ) : rec._state === "rejected" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 8, background: "var(--surface-2)", color: "var(--ink-55)", fontSize: 12, width: "100%", justifyContent: "center" }}>
            <span>Rejected · we'll learn from this</span>
          </div>
        ) : (<>
          <button className="cm-btn is-ghost" style={{ height: 30, fontSize: 12.5 }} onClick={onReject}>
            {Icons.x}
            <span>Reject</span>
          </button>
          <button className="cm-btn" style={{ height: 30, fontSize: 12.5 }}>Move…</button>
          <div style={{ flex: 1 }}></div>
          <button className="cm-btn is-primary" style={{ height: 30, fontSize: 12.5 }} onClick={onAccept}>
            {Icons.check}<span>Accept</span>
          </button>
        </>)}
      </div>
    </div>
  );
}

function CoachStat({ label, value, sub }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>{label}</div>
      <div className="cm-stat" style={{ fontSize: 24, marginTop: 2 }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--ink-40)", marginTop: 2 }}>{sub}</div>
    </div>
  );
}

function AICoach() {
  const seed = [
    { title: "Deep work · Roadmap synthesis", category: "deep", when: "Wed 15:00 → 17:00", duration: "2h", daySlot: "after Priya 1:1",
      slotStart: 8, slotDur: 2, confidence: 92,
      why: [
        "You ship 3.4× more written work between 14:00 and 17:00 — historical signal across 11 weeks.",
        "Calendar is clear of meetings; no travel buffer needed.",
        "You marked the Q3 roadmap as your #1 priority on Monday's intent check-in."
      ],
      targets: ["gmail", "outlook", "icloud"] },
    { title: "Easy run · 5km Presidio loop", category: "fitness", when: "Tue 07:30 → 08:15", duration: "45m", daySlot: "before stand-up",
      slotStart: 0, slotDur: 1, confidence: 88,
      why: [
        "Fitness hours are 2h short of your 4h weekly target.",
        "Weather forecast: 58°F, 8% rain. Last Tuesday's run logged at 6:24 pace.",
        "Sleep ended at 06:48 — enough recovery for a Z2 effort."
      ],
      targets: ["gmail", "outlook", "icloud"] },
    { title: "Wind-down · Reading", category: "reading", when: "Mon 21:00 → 22:00", duration: "1h", daySlot: "before sleep window",
      slotStart: 12, slotDur: 1, confidence: 81,
      why: [
        "Reading hours are 1.5h short this week. You finished 7 Powers Ch. 4 last Thursday.",
        "Sleep-onset improves 23 min on nights you read vs. screen time.",
        "No evening commitments — protected at the iCloud level."
      ],
      targets: ["icloud"] },
    { title: "Sleep window · Lights out 22:15", category: "sleep", when: "Mon–Thu 22:15 → 06:45", duration: "8h 30m", daySlot: "nightly",
      slotStart: 13, slotDur: 1, confidence: 95,
      why: [
        "Aligns Wednesday's 06:30 founder breakfast with your 7.5h minimum.",
        "Your highest-output weeks correlate with ≥ 22:30 lights-out (r=0.74).",
        "Currently 2h short of your weekly sleep target."
      ],
      targets: ["icloud"] },
    { title: "Family · Pickup + park", category: "family", when: "Thu 16:30 → 18:00", duration: "1h 30m", daySlot: "after 1:1",
      slotStart: 9, slotDur: 1.5, confidence: 78,
      why: [
        "It's the only afternoon all parents are free this week.",
        "Family hours are met — but Thursdays specifically are 0/2 the last fortnight.",
        "Auto-decline any meeting that crosses this window."
      ],
      targets: ["icloud", "gmail"] },
    { title: "Recovery · Slow morning", category: "recovery", when: "Sat 09:00 → 11:00", duration: "2h", daySlot: "no meetings",
      slotStart: 2, slotDur: 2, confidence: 86,
      why: [
        "You logged 47 meeting-hours Mon–Fri — 18% above your sustainable ceiling.",
        "Recovery debt projection: 1 sick day in 3 weeks if untreated.",
        "Saturday morning has zero historical meeting density."
      ],
      targets: ["icloud", "yahoo"] },
  ];

  const [recs, setRecs] = React.useState(seed);
  const [accepted, setAccepted] = React.useState(new Set());
  const [rejected, setRejected] = React.useState(new Set());
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  async function regenerate() {
    setLoading(true);
    setError(null);
    try {
      const prompt = `You are CalendarMesh AI's Time Coach. Generate 6 fresh weekly time-block recommendations for a founder named Anya for the week of May 13-19, 2026.

Anya's context this week:
- Working on Q3 roadmap (highest priority), board prep on Friday, hiring an Eng lead
- Fitness target 4h/wk (currently 2h short), reading target 3h/wk (1.5h short), sleep target 56h/wk (2h short)
- Family target 8h/wk (on target), deep work target 10h/wk (3.5h short)
- Highest output between 14:00-17:00 historically (3.4x more written work)
- Currently meeting-saturated Mon-Wed; lighter Thu-Fri afternoons

Return ONLY a valid JSON array of exactly 6 objects with this exact schema:
[{
  "title": "Short specific block name (5-7 words, no quotes)",
  "category": "deep" | "fitness" | "reading" | "sleep" | "family" | "recovery",
  "when": "Day HH:MM → HH:MM (e.g. Wed 15:00 → 17:00)",
  "duration": "e.g. 2h or 45m",
  "daySlot": "Short context note (3-5 words)",
  "slotStart": number 0-13 (column position for preview),
  "slotDur": number 1-3 (column width),
  "confidence": number 70-96,
  "why": ["3 sentences", "each citing different evidence", "concrete + specific numbers when possible"],
  "targets": ["icloud", "gmail", "outlook"] // 1-3 providers
}]

Make the reasons specific and surprising — cite Anya's actual history, weather, sleep, energy curves, meeting density. No fluff. Output JSON only, no preamble.`;

      let txt = await window.claude.complete(prompt);
      // Strip code fences if present
      txt = txt.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
      const parsed = JSON.parse(txt);
      if (Array.isArray(parsed) && parsed.length) {
        setRecs(parsed);
        setAccepted(new Set());
        setRejected(new Set());
      } else {
        throw new Error("Unexpected response shape");
      }
    } catch (e) {
      setError("Couldn't generate fresh recommendations — using the saved set.");
    } finally {
      setLoading(false);
    }
  }

  function accept(i) {
    setAccepted(s => new Set([...s, i]));
  }
  function reject(i) {
    setRejected(s => new Set([...s, i]));
  }

  const visibleRecs = recs.map((r, i) => ({ ...r, _idx: i, _state: accepted.has(i) ? "accepted" : rejected.has(i) ? "rejected" : "pending" }));
  const pendingCount = visibleRecs.filter(r => r._state === "pending").length;
  const acceptedCount = accepted.size;

  return (
    <div className="cm cm-screen" data-screen-label="04 AI Time Coach">
      <Sidebar active="AI Time Coach"/>
      <main className="cm-main">
        <Topbar crumb={["Workspace", "AI Time Coach"]} date="Plan for May 13 — May 19"/>
        <div className="cm-content" style={{ overflow: "auto" }}>
          {/* Hero */}
          <div className="cm-card" style={{ padding: "20px 22px", display: "flex", gap: 22, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--accent-ink)", padding: "3px 8px", background: "var(--accent-soft)", border: "1px solid var(--accent-border)", borderRadius: 999, marginBottom: 10, letterSpacing: "0.04em", textTransform: "uppercase", fontWeight: 600 }}>
                <span style={{ color: "var(--accent)" }}>{Icons.sparkle}</span>
                <span>Weekly plan</span>
              </div>
              <h1 className="cm-h1" style={{ fontSize: 22 }}>{recs.length} recommendations to <span style={{ color: "var(--accent)" }}>protect</span> {recs.reduce((s, r) => s + (r.duration?.match(/(\d+(?:\.\d+)?)\s*h/i) ? parseFloat(r.duration) : 0.75), 0).toFixed(1)} hours this week.</h1>
              <div className="cm-sub" style={{ marginTop: 4 }}>
                Based on your last 12 weeks of calendar patterns, energy logs, and life-block targets. Each block syncs across all calendars as a privacy-safe hold.
                {error && <div style={{ marginTop: 6, color: "var(--warn)", fontSize: 12 }}>{error}</div>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 28, paddingLeft: 22, borderLeft: "1px solid var(--hairline)" }}>
              <CoachStat label="Pending" value={pendingCount} sub="awaiting decision"/>
              <CoachStat label="Accepted" value={acceptedCount} sub={acceptedCount ? "ready to sync" : "—"}/>
              <CoachStat label="Privacy" value="100%" sub="titles never sync"/>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, alignSelf: "center" }}>
              <button className="cm-btn is-lg is-accent" disabled={!acceptedCount}>
                {Icons.sparkle}<span>Apply{acceptedCount ? ` (${acceptedCount})` : ""}</span>
              </button>
              <button className="cm-btn" onClick={regenerate} disabled={loading}>
                {loading ? (
                  <span style={{
                    display: "inline-block", width: 12, height: 12, border: "2px solid currentColor", borderTopColor: "transparent",
                    borderRadius: 999, animation: "cmspin .8s linear infinite", marginRight: 4
                  }}></span>
                ) : Icons.sparkle}
                <span>{loading ? "Thinking…" : "Regenerate with AI"}</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <CoachTab label="All recommendations" count={6} active/>
            <CoachTab label="Deep work" count={1}/>
            <CoachTab label="Fitness" count={1}/>
            <CoachTab label="Sleep" count={1}/>
            <CoachTab label="Family" count={1}/>
            <CoachTab label="Reading & recovery" count={2}/>
            <div style={{ flex: 1 }}></div>
            <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>Sort: <b style={{ color: "var(--ink)", fontWeight: 600 }}>highest confidence ↓</b></div>
          </div>

          {/* Cards grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {visibleRecs.map(r => <CoachCard key={r._idx} rec={r} onAccept={() => accept(r._idx)} onReject={() => reject(r._idx)}/>)}
          </div>

          {/* Footer */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 12 }}>
            <span style={{ color: "var(--ink-55)" }}>{Icons.shield}</span>
            <div style={{ fontSize: 12.5, color: "var(--ink-70)" }}>
              <b style={{ color: "var(--ink)" }}>How the Coach learns:</b> accepted blocks become positive signal; rejected ones tune future suggestions. We never read event titles you haven't given access to.
            </div>
            <div style={{ flex: 1 }}></div>
            <button className="cm-btn is-ghost" style={{ height: 28, fontSize: 12 }}>Adjust targets</button>
            <button className="cm-btn" style={{ height: 28, fontSize: 12 }}>What changed?</button>
          </div>
        </div>
      </main>
    </div>
  );
}

function CoachTab({ label, count, active }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      height: 30, padding: "0 12px", borderRadius: 8,
      fontSize: 12.5, fontWeight: 500,
      background: active ? "var(--surface)" : "transparent",
      color: active ? "var(--ink)" : "var(--ink-55)",
      border: active ? "1px solid var(--hairline)" : "1px solid transparent",
      boxShadow: active ? "var(--shadow-sm)" : "none",
    }}>
      <span>{label}</span>
      <span style={{ fontSize: 11, color: active ? "var(--ink-40)" : "var(--ink-40)" }}>{count}</span>
    </div>
  );
}

window.AICoach = AICoach;
