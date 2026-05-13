// Unified Timeline — week view across all providers

function Timeline() {
  const days = [
    { name: "Mon", date: 13 },
    { name: "Tue", date: 14 },
    { name: "Wed", date: 15, today: true },
    { name: "Thu", date: 16 },
    { name: "Fri", date: 17 },
    { name: "Sat", date: 18 },
    { name: "Sun", date: 19 },
  ];
  // Time axis: 7am → 9pm = 14 hours
  const startHour = 7, endHour = 21;
  const hours = [];
  for (let h = startHour; h <= endHour; h++) hours.push(h);
  const pxPerHour = 56;
  const colHeight = (endHour - startHour) * pxPerHour;

  // Event placement: [dayIdx, startHour, endHour, kind, provider, title, attendees, conflict?]
  const events = [
    // Mon
    { d: 0, s: 8,    e: 8.5,  k: "real", p: "outlook", t: "Stand-up", a: "6 ppl" },
    { d: 0, s: 9,    e: 10,   k: "real", p: "gmail",   t: "Northwind review", a: "Marc, Lila +2" },
    { d: 0, s: 10,   e: 11,   k: "mirror", t: "11:00–12:00" },
    { d: 0, s: 13,   e: 14.5, k: "ai", t: "Deep work · Strategy memo", note: "after focus dip" },
    { d: 0, s: 15,   e: 16,   k: "real", p: "icloud", t: "Therapy", priv: true },
    { d: 0, s: 18,   e: 19,   k: "ai", t: "Reading · 7 Powers" },
    // Tue
    { d: 1, s: 7.5,  e: 8.25, k: "ai", t: "Run · easy 5k" },
    { d: 1, s: 9,    e: 9.5,  k: "real", p: "gmail", t: "Stand-up · Atlas", a: "team" },
    { d: 1, s: 10,   e: 12,   k: "real", p: "outlook", t: "Board prep block", a: "Felix" },
    { d: 1, s: 12,   e: 13,   k: "real", p: "icloud", t: "Lunch · Maya" },
    { d: 1, s: 14,   e: 15,   k: "real", p: "outlook", t: "Hiring · Eng lead", a: "5 ppl" },
    { d: 1, s: 15.5, e: 17,   k: "ai", t: "Deep work · Reviews" },
    // Wed (today)
    { d: 2, s: 7,    e: 7.75, k: "real", p: "yahoo", t: "Pilates", a: "studio" },
    { d: 2, s: 8.5,  e: 9.5,  k: "real", p: "gmail", t: "Founder office hours" },
    { d: 2, s: 10,   e: 11,   k: "real", p: "outlook", t: "1:1 · Priya" },
    { d: 2, s: 11,   e: 12,   k: "real", p: "outlook", t: "Investor sync · Felix", conflict: true },
    { d: 2, s: 11.5, e: 12.5, k: "real", p: "gmail", t: "Press briefing · TC", conflict: true, overlap: true },
    { d: 2, s: 13,   e: 14.5, k: "mirror", t: "Therapy hold" },
    { d: 2, s: 15,   e: 17,   k: "ai", t: "Deep work · Roadmap" },
    { d: 2, s: 18,   e: 19.5, k: "real", p: "icloud", t: "Family dinner" },
    // Thu
    { d: 3, s: 8,    e: 8.75, k: "real", p: "icloud", t: "School drop-off" },
    { d: 3, s: 9,    e: 10.5, k: "real", p: "outlook", t: "All hands", a: "company" },
    { d: 3, s: 11,   e: 12,   k: "real", p: "gmail", t: "Customer · Acme" },
    { d: 3, s: 12.5, e: 13.5, k: "ai", t: "Walk + lunch" },
    { d: 3, s: 14,   e: 15.5, k: "real", p: "outlook", t: "Design crit" },
    { d: 3, s: 16,   e: 17,   k: "real", p: "gmail", t: "1:1 · Priya" },
    { d: 3, s: 18,   e: 19,   k: "ai", t: "Reading" },
    // Fri
    { d: 4, s: 9,    e: 10.5, k: "real", p: "outlook", t: "Board prep — agenda lock" },
    { d: 4, s: 11,   e: 11.5, k: "real", p: "gmail", t: "Quick sync" },
    { d: 4, s: 13,   e: 14,   k: "real", p: "icloud", t: "Eye doctor", priv: true },
    { d: 4, s: 14.5, e: 16.5, k: "ai", t: "Deep work · Q3 OKRs" },
    { d: 4, s: 17,   e: 18,   k: "real", p: "yahoo", t: "Run · long" },
    // Sat
    { d: 5, s: 8,    e: 9.5,  k: "real", p: "yahoo", t: "Long run · Presidio" },
    { d: 5, s: 11,   e: 12,   k: "mirror", t: "Recovery" },
    { d: 5, s: 15,   e: 16.5, k: "ai", t: "Family · Park day" },
    // Sun
    { d: 6, s: 9,    e: 10,   k: "ai", t: "Reading · slow morning" },
    { d: 6, s: 18,   e: 20,   k: "real", p: "icloud", t: "Family dinner · in-laws" },
  ];

  function yFor(h) { return (h - startHour) * pxPerHour; }

  return (
    <div className="cm cm-screen" data-screen-label="03 Unified Timeline">
      <Sidebar active="Unified Timeline" unsynced={12}/>
      <main className="cm-main">
        <Topbar crumb={["Workspace", "Unified Timeline"]} date="May 13 — May 19, 2026"/>

        {/* Toolbar */}
        <div style={{ padding: "16px 28px 12px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--hairline)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, background: "var(--surface-2)", border: "1px solid var(--hairline)", borderRadius: 8, padding: 2 }}>
            <button className="cm-btn is-ghost" style={{ height: 26, padding: "0 10px", fontSize: 12 }}>Day</button>
            <button className="cm-btn" style={{ height: 26, padding: "0 10px", fontSize: 12, background: "var(--surface)", boxShadow: "var(--shadow-sm)", border: "1px solid var(--hairline)" }}>Week</button>
            <button className="cm-btn is-ghost" style={{ height: 26, padding: "0 10px", fontSize: 12 }}>Month</button>
          </div>
          <button className="cm-btn" style={{ height: 28, fontSize: 12, padding: "0 8px" }}>Today</button>
          <button className="cm-btn is-ghost" style={{ width: 28, padding: 0, height: 28 }}>‹</button>
          <button className="cm-btn is-ghost" style={{ width: 28, padding: 0, height: 28 }}>›</button>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>May 2026</div>
          <div style={{ flex: 1 }}></div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 11.5, color: "var(--ink-55)" }}>
            <SourceToggle which="gmail" label="Gmail"/>
            <SourceToggle which="outlook" label="Outlook"/>
            <SourceToggle which="yahoo" label="Yahoo"/>
            <SourceToggle which="icloud" label="iCloud"/>
            <div style={{ width: 1, height: 16, background: "var(--hairline)" }}></div>
            <ToggleChip label="Mirrors" on/>
            <ToggleChip label="AI blocks" on accent/>
          </div>
        </div>

        {/* Calendar */}
        <div style={{ flex: 1, overflow: "auto", padding: "0 28px 24px" }}>
          {/* Day header row */}
          <div style={{ display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)", borderBottom: "1px solid var(--hairline)", position: "sticky", top: 0, background: "var(--bg)", zIndex: 4, paddingTop: 14 }}>
            <div></div>
            {days.map(d => (
              <div key={d.date} style={{ padding: "6px 10px 10px", textAlign: "left", borderLeft: "1px solid var(--hairline)" }}>
                <div style={{ fontSize: 10.5, color: d.today ? "var(--accent)" : "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>{d.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em",
                    color: d.today ? "#fff" : "var(--ink)",
                    background: d.today ? "var(--accent)" : "transparent",
                    width: d.today ? 30 : "auto", height: d.today ? 30 : "auto",
                    borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center",
                    padding: d.today ? 0 : undefined,
                  }}>{d.date}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-40)" }}>
                    {d.date === 15 ? "today" : null}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* All-day strip */}
          <div style={{ display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)", borderBottom: "1px solid var(--hairline)", minHeight: 30 }}>
            <div style={{ fontSize: 9.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", padding: "10px 4px", textAlign: "right" }}>All-day</div>
            <div style={{ borderLeft: "1px solid var(--hairline)", padding: "6px 6px" }}>
              <div style={{ fontSize: 10.5, padding: "2px 6px", background: "var(--outlook-soft)", border: "1px solid var(--hairline)", borderLeft: "3px solid var(--outlook)", borderRadius: 4, color: "var(--ink-70)" }}>NYC offsite (travel)</div>
            </div>
            <div style={{ borderLeft: "1px solid var(--hairline)" }}></div>
            <div style={{ borderLeft: "1px solid var(--hairline)" }}></div>
            <div style={{ borderLeft: "1px solid var(--hairline)", padding: "6px 6px" }}>
              <div className="cm-hatch" style={{ fontSize: 10.5, padding: "2px 6px", background: "rgba(245,247,251,0.04)", border: "1px dashed var(--hairline-strong)", borderRadius: 4, color: "var(--ink-55)" }}>Mirror · Travel hold</div>
            </div>
            <div style={{ borderLeft: "1px solid var(--hairline)" }}></div>
            <div style={{ borderLeft: "1px solid var(--hairline)" }}></div>
            <div style={{ borderLeft: "1px solid var(--hairline)" }}></div>
          </div>

          {/* Time grid */}
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)" }}>
            {/* Hour rows in gutter */}
            <div style={{ position: "relative" }}>
              {hours.map(h => (
                <div key={h} style={{ height: pxPerHour, fontSize: 10.5, color: "var(--ink-40)", textAlign: "right", paddingRight: 8, paddingTop: 2, fontVariantNumeric: "tabular-nums" }}>
                  {h === 12 ? "12 pm" : h > 12 ? `${h - 12} pm` : `${h} am`}
                </div>
              ))}
            </div>
            {/* Day columns */}
            {days.map((d, di) => (
              <div key={di} style={{ position: "relative", borderLeft: "1px solid var(--hairline)" }}>
                {/* hour grid lines */}
                {hours.map((h, hi) => (
                  <div key={h} style={{ height: pxPerHour, borderTop: hi === 0 ? "none" : "1px solid var(--hairline)" }}>
                    <div style={{ height: pxPerHour / 2, borderBottom: "1px dashed rgba(0,0,0,0.04)" }}></div>
                  </div>
                ))}
                {/* Now line for today */}
                {d.today && (
                  <div style={{ position: "absolute", left: 0, right: 0, top: yFor(11.4), zIndex: 5, pointerEvents: "none" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div style={{ width: 8, height: 8, borderRadius: 999, background: "var(--danger)", marginLeft: -4 }}></div>
                      <div style={{ flex: 1, height: 1.5, background: "var(--danger)" }}></div>
                    </div>
                  </div>
                )}
                {/* Events */}
                {events.filter(e => e.d === di).map((e, i) => {
                  const top = yFor(e.s);
                  const height = Math.max(22, (e.e - e.s) * pxPerHour - 2);
                  const left = e.overlap ? "52%" : "2%";
                  const width = e.overlap || events.some(o => o !== e && o.d === e.d && o.overlap && Math.abs(o.s - e.s) < 1) ? "46%" : "96%";
                  return <CalEvent key={i} ev={e} top={top} height={height} left={left} width={width}/>;
                })}
              </div>
            ))}
          </div>

          {/* Legend footer */}
          <div style={{ marginTop: 16, display: "flex", gap: 18, fontSize: 11.5, color: "var(--ink-55)", padding: "12px 14px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 12 }}>
            <Legend swatch={<EventSwatch kind="real" prov="gmail"/>} label="Real event · provider color"/>
            <Legend swatch={<EventSwatch kind="mirror"/>} label="Mirror busy block · hatched, title hidden"/>
            <Legend swatch={<EventSwatch kind="ai"/>} label="AI-suggested block · dashed indigo"/>
            <div style={{ flex: 1 }}></div>
            <div style={{ color: "var(--ink-40)" }}>Showing 4 sources · 14 hr window</div>
          </div>
        </div>
      </main>
    </div>
  );
}

function CalEvent({ ev, top, height, left, width }) {
  const provColors = { gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)" };
  const tints = {
    gmail: "var(--gmail-soft)",
    outlook: "var(--outlook-soft)",
    yahoo: "var(--yahoo-soft)",
    icloud: "var(--icloud-soft)",
  };

  const base = {
    position: "absolute",
    top, height,
    left, width,
    borderRadius: 8,
    overflow: "hidden",
    fontSize: 11.5,
    padding: "5px 8px 5px 10px",
    display: "flex", flexDirection: "column",
    boxShadow: "var(--shadow-sm)",
  };

  if (ev.k === "mirror") {
    return (
      <div className="cm-hatch" style={{
        ...base,
        background: "rgba(245,247,251,0.04)",
        border: "1px dashed var(--hairline-strong)",
        color: "var(--ink-55)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 600, fontSize: 11 }}>
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 5h8M5 1v8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6"/></svg>
          <span>Busy</span>
        </div>
        <div style={{ fontSize: 10, color: "var(--ink-40)" }}>mirror · {ev.t}</div>
      </div>
    );
  }

  if (ev.k === "ai") {
    return (
      <div style={{
        ...base,
        background: "linear-gradient(180deg, var(--accent-tint), var(--accent-soft))",
        border: "1px dashed var(--accent-border)",
        color: "var(--accent-ink)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 600, fontSize: 11.5 }}>
          <span style={{ color: "var(--accent)" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/></svg>
          </span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.t}</span>
        </div>
        {ev.note && height > 36 && <div style={{ fontSize: 10, opacity: 0.65, marginTop: 1 }}>{ev.note}</div>}
      </div>
    );
  }

  // real
  return (
    <div style={{
      ...base,
      background: tints[ev.p],
      borderLeft: `3px solid ${provColors[ev.p]}`,
      border: `1px solid var(--hairline)`,
      borderLeftWidth: 3, borderLeftColor: provColors[ev.p],
      color: "var(--ink)",
      outline: ev.conflict ? `1.5px solid var(--danger)` : "none",
      outlineOffset: ev.conflict ? -1 : 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {ev.conflict && (
          <span style={{ color: "var(--danger)" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l10 17H2L12 3zm0 6v5m0 2v1.5"/></svg>
          </span>
        )}
        {ev.priv && (
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
        )}
        <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 11.5 }}>{ev.t}</span>
      </div>
      {ev.a && height > 36 && (
        <div style={{ fontSize: 10, color: "var(--ink-55)", marginTop: 1 }}>{ev.a}</div>
      )}
    </div>
  );
}

function SourceToggle({ which, label }) {
  const colors = { gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)" };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[which] }}></span>
      <span>{label}</span>
    </div>
  );
}

function ToggleChip({ label, on, accent }) {
  const bg = on ? (accent ? "var(--accent-soft)" : "var(--ink)") : "var(--surface)";
  const fg = on ? (accent ? "var(--accent-ink)" : "#fff") : "var(--ink-55)";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 999,
      background: bg, color: fg, fontSize: 11.5, fontWeight: 500,
      border: accent && on ? "1px solid var(--accent-border)" : on ? "1px solid var(--ink)" : "1px solid var(--hairline)"
    }}>
      {accent && <span style={{ color: "var(--accent)" }}>{Icons.sparkle}</span>}
      {label}
    </div>
  );
}

function EventSwatch({ kind, prov }) {
  if (kind === "mirror") return <span className="cm-hatch" style={{ width: 18, height: 12, borderRadius: 3, background: "rgba(245,247,251,0.05)", border: "1px dashed var(--hairline-strong)" }}></span>;
  if (kind === "ai") return <span style={{ width: 18, height: 12, borderRadius: 3, background: "var(--accent-soft)", border: "1px dashed var(--accent-border)" }}></span>;
  return <span style={{ width: 18, height: 12, borderRadius: 3, background: "var(--gmail-soft)", borderLeft: "3px solid var(--gmail)", border: "1px solid var(--hairline)", borderLeftWidth: 3, borderLeftColor: "var(--gmail)" }}></span>;
}

window.Timeline = Timeline;
