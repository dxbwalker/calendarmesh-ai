// Dashboard screen for CalendarMesh AI

function RingScore({ value = 84, size = 120 }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - value / 100);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--ink-10)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke="url(#ringgrad)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off}
          transform={`rotate(-90 ${size/2} ${size/2})`}/>
        <defs>
          <linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(0.55 0.10 155)"/>
            <stop offset="100%" stopColor="oklch(0.42 0.09 265)"/>
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div className="cm-stat" style={{ fontSize: 38 }}>{value}</div>
        <div style={{ fontSize: 10.5, color: "var(--ink-55)", marginTop: 2 }}>of 100</div>
      </div>
    </div>
  );
}

function MiniSpark({ data, color = "var(--accent)" }) {
  const w = 200, h = 36;
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 4) - 2;
    return [x, y];
  });
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const dFill = d + ` L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <path d={dFill} fill={color} opacity="0.10"/>
      <path d={d} fill="none" stroke={color} strokeWidth="1.5"/>
      {pts.map((p, i) => i === pts.length - 1 && <circle key={i} cx={p[0]} cy={p[1]} r="2.5" fill={color}/>)}
    </svg>
  );
}

function LifeBlockRow({ icon, name, target, actual, unit = "hr" }) {
  const pct = Math.min(100, (actual / target) * 100);
  const short = actual < target;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderTop: "1px solid var(--hairline)" }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-70)" }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{name}</div>
        <div style={{ marginTop: 4, height: 4, background: "var(--ink-10)", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: pct + "%", height: "100%", background: short ? "var(--warn)" : "var(--good)", borderRadius: 999 }}></div>
        </div>
      </div>
      <div style={{ textAlign: "right", fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
        <div style={{ fontWeight: 600 }}>{actual}<span style={{ color: "var(--ink-40)" }}>/{target}{unit}</span></div>
        <div style={{ color: short ? "var(--warn)" : "var(--good)", fontSize: 11 }}>
          {short ? `${(target - actual).toFixed(1)}${unit} short` : "On target"}
        </div>
      </div>
    </div>
  );
}

function SourceRow({ which, email, eventCount, lastSync, status = "ok" }) {
  const glyphs = { gmail: Icons.pGmail, outlook: Icons.pOutlook, yahoo: Icons.pYahoo, icloud: Icons.pIcloud };
  const labels = { gmail: "Gmail", outlook: "Outlook", yahoo: "Yahoo", icloud: "iCloud" };
  const statusColor = { ok: "var(--good)", warn: "var(--warn)", err: "var(--danger)" }[status];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderTop: "1px solid var(--hairline)" }}>
      <div>{glyphs[which]}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{labels[which]}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-55)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</div>
      </div>
      <div style={{ textAlign: "right", fontSize: 11.5, color: "var(--ink-55)" }}>
        <div>{eventCount} events</div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end", marginTop: 2 }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: statusColor }}></span>
          <span>{lastSync}</span>
        </div>
      </div>
    </div>
  );
}

function FixWeekCard() {
  return (
    <div style={{
      background: "linear-gradient(135deg, oklch(0.20 0.05 265), oklch(0.13 0.02 270))",
      color: "#fff",
      borderRadius: 14,
      padding: "20px 22px",
      position: "relative",
      overflow: "hidden",
      boxShadow: "var(--shadow-md)",
    }}>
      {/* mesh background */}
      <div style={{ position: "absolute", inset: 0,
        background: "radial-gradient(60% 100% at 100% 0%, oklch(0.52 0.16 270 / 0.35) 0%, transparent 60%), radial-gradient(50% 80% at 0% 100%, oklch(0.65 0.12 200 / 0.18) 0%, transparent 60%)" }}></div>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, opacity: 0.72, padding: "3px 8px", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 999, marginBottom: 10 }}>
            <span style={{ color: "oklch(0.85 0.10 265)" }}>{Icons.sparkle}</span>
            <span style={{ letterSpacing: "0.04em", textTransform: "uppercase" }}>This week</span>
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 22, letterSpacing: "-0.02em", fontWeight: 600 }}>
            CalendarMesh can resolve <span style={{ color: "oklch(0.88 0.08 200)" }}>17 gaps</span> in 38 seconds.
          </div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 6, maxWidth: 540, lineHeight: 1.45 }}>
            Create 11 mirror busy blocks across providers, resolve 3 double-bookings, and place 6 protected life blocks — fitness, deep work, sleep, family.
          </div>
        </div>
        <button className="cm-btn is-lg" style={{ background: "#fff", color: "var(--ink)", border: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.25)" }}>
          Fix my week
          {Icons.arrow}
        </button>
      </div>
    </div>
  );
}

function StatTile({ label, value, sub, trend, accent }) {
  return (
    <div className="cm-card" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: 12, color: "var(--ink-55)", letterSpacing: "-0.005em" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <div className="cm-stat">{value}</div>
        {trend && <div style={{ fontSize: 11.5, color: accent || "var(--ink-55)", fontWeight: 500 }}>{trend}</div>}
      </div>
      {sub && <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>{sub}</div>}
    </div>
  );
}

function Dashboard() {
  return (
    <div className="cm cm-screen" data-screen-label="01 Dashboard">
      <Sidebar active="Dashboard"/>
      <main className="cm-main">
        <Topbar crumb={["Workspace", "Dashboard"]} date="Week of May 13 — May 19, 2026"/>
        <div className="cm-content" style={{ overflow: "auto" }}>
          {/* Page header */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
            <div style={{ flex: 1 }}>
              <h1 className="cm-h1">Good morning, Anya.</h1>
              <div className="cm-sub">Your week is <b style={{ color: "var(--ink)" }}>mostly synced</b>. Two new conflicts surfaced overnight.</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="cm-btn">{Icons.plus}<span>New block</span></button>
              <button className="cm-btn is-primary">{Icons.sparkle}<span>Run weekly plan</span></button>
            </div>
          </div>

          {/* Fix my week banner */}
          <FixWeekCard/>

          {/* Two-column grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 18 }}>
            {/* LEFT: Sync health + stats */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {/* Health card */}
              <div className="cm-card" style={{ padding: "18px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Weekly sync health</div>
                  <span className="cm-pill" style={{ background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent" }}>
                    <span className="dot"></span>+6 vs last week
                  </span>
                  <div style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--ink-40)" }}>4-week trend</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                  <RingScore value={84}/>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <SubMetric label="Mirror coverage" value="92%" hint="313 of 340 events"/>
                      <SubMetric label="Conflicts resolved" value="86%" hint="14 of 16 last week"/>
                      <SubMetric label="Life blocks met" value="3/5" hint="fitness, sleep, family" tone="warn"/>
                      <SubMetric label="Privacy leaks" value="0" hint="titles never crossed"/>
                    </div>
                    <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--hairline)", display: "flex", alignItems: "center", gap: 12 }}>
                      <MiniSpark data={[62, 65, 71, 68, 74, 78, 84]}/>
                      <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>Up from 62 four weeks ago.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stat tiles */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <StatTile label="Unsynced events" value="12" sub="across 4 calendars" trend="+3 today" accent="var(--warn)"/>
                <StatTile label="Conflicts" value="3" sub="2 double-booked, 1 travel" trend="needs review" accent="var(--danger)"/>
                <StatTile label="Hours protected" value="11.5" sub="of 14 weekly target" trend="this week"/>
              </div>

              {/* Missing life blocks */}
              <div className="cm-card">
                <div className="cm-card-h">
                  <span className="title">Life blocks this week</span>
                  <span className="cm-pill" style={{ background: "var(--warn-soft)", color: "var(--warn)", borderColor: "transparent" }}><span className="dot"></span>2 short</span>
                  <div className="meta">Targets set on May 1</div>
                </div>
                <div>
                  <LifeBlockRow icon={Icons.brain} name="Deep work" target={10} actual={6.5}/>
                  <LifeBlockRow icon={Icons.dumbbell} name="Fitness" target={4} actual={2.0}/>
                  <LifeBlockRow icon={Icons.book} name="Reading" target={3} actual={1.5}/>
                  <LifeBlockRow icon={Icons.moon} name="Sleep" target={56} actual={54}/>
                  <LifeBlockRow icon={Icons.heart} name="Family" target={8} actual={8.5}/>
                </div>
              </div>
            </div>

            {/* RIGHT: Sources + this week mini-cal */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div className="cm-card">
                <div className="cm-card-h">
                  <span className="title">Connected sources</span>
                  <div className="meta">4 calendars · 1,128 events</div>
                </div>
                <div>
                  <SourceRow which="gmail" email="anya@calendarmesh.ai" eventCount={426} lastSync="2 min ago"/>
                  <SourceRow which="outlook" email="anya.k@acmecorp.com" eventCount={512} lastSync="just now"/>
                  <SourceRow which="icloud" email="anya@me.com" eventCount={144} lastSync="14 min ago" status="warn"/>
                  <SourceRow which="yahoo" email="ak.kapoor@yahoo.com" eventCount={46} lastSync="1 hr ago"/>
                </div>
                <div style={{ padding: "12px 16px", borderTop: "1px solid var(--hairline)", display: "flex", gap: 8 }}>
                  <button className="cm-btn" style={{ flex: 1 }}>{Icons.plus}<span>Add source</span></button>
                  <button className="cm-btn is-ghost">{Icons.link}<span>Manual ICS</span></button>
                </div>
              </div>

              {/* This week mini overview */}
              <div className="cm-card" style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>This week at a glance</div>
                  <div style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--ink-40)" }}>9a — 9p · all sources</div>
                </div>
                <MiniWeek/>
                <div style={{ display: "flex", gap: 16, marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--hairline)", fontSize: 11.5 }}>
                  <Legend swatch={<span style={{ width: 10, height: 10, borderRadius: 3, background: "linear-gradient(90deg,var(--gmail),var(--outlook))" }}></span>} label="Real events"/>
                  <Legend swatch={<span className="cm-hatch" style={{ width: 10, height: 10, borderRadius: 3, background: "var(--surface-2)", border: "1px solid var(--hairline-strong)" }}></span>} label="Mirror busy"/>
                  <Legend swatch={<span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent-soft)", border: "1px dashed var(--accent-border)" }}></span>} label="AI block"/>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SubMetric({ label, value, hint, tone }) {
  const color = { warn: "var(--warn)", danger: "var(--danger)" }[tone] || "var(--ink)";
  return (
    <div>
      <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 22, letterSpacing: "-0.02em", fontWeight: 600, color }}>{value}</div>
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-40)", marginTop: 1 }}>{hint}</div>
    </div>
  );
}

function Legend({ swatch, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--ink-55)" }}>
      {swatch}<span>{label}</span>
    </div>
  );
}

// Mini week visualization — 7 columns, blocks layered
function MiniWeek() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  // Each block: [topPct, heightPct, kind, prov]
  const data = [
    [[ 8, 18, "real", "outlook"], [30, 14, "real", "gmail"], [55, 12, "mirror"], [78, 10, "ai"]],
    [[12, 20, "real", "gmail"],   [40, 12, "mirror"],         [60, 16, "real", "outlook"], [82, 8, "ai"]],
    [[ 6, 14, "ai"],               [25, 22, "real", "outlook"], [55, 10, "mirror"], [70, 14, "real", "gmail"]],
    [[15, 18, "real", "icloud"],  [42, 16, "real", "outlook"], [65, 12, "mirror"], [85, 8, "ai"]],
    [[10, 12, "real", "gmail"],   [28, 18, "real", "yahoo"],   [52, 14, "mirror"], [72, 18, "real", "outlook"]],
    [[20, 10, "ai"],              [40, 14, "real", "icloud"]],
    [[15, 14, "ai"],              [38, 12, "real", "icloud"]],
  ];
  const provColors = { gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)" };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, height: 130 }}>
      {days.map((d, i) => (
        <div key={d} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 10.5, color: "var(--ink-40)", textAlign: "center", letterSpacing: "0.04em", textTransform: "uppercase" }}>{d}</div>
          <div style={{ position: "relative", flex: 1, background: "var(--surface-2)", borderRadius: 6, overflow: "hidden", border: "1px solid var(--hairline)" }}>
            {data[i].map(([t, h, kind, prov], k) => {
              const common = { position: "absolute", left: 2, right: 2, top: `${t}%`, height: `${h}%`, borderRadius: 3 };
              if (kind === "real") {
                return <div key={k} style={{ ...common, background: provColors[prov], opacity: 0.85 }}/>;
              }
              if (kind === "mirror") {
                return <div key={k} className="cm-hatch" style={{ ...common, background: "rgba(245,247,251,0.05)", border: "1px solid var(--hairline-strong)" }}/>;
              }
              return <div key={k} style={{ ...common, background: "var(--accent-soft)", border: "1px dashed var(--accent-border)" }}/>;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

window.Dashboard = Dashboard;
