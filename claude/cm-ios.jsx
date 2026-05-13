// iOS companion screen for CalendarMesh AI

function IOSCompanion() {
  return (
    <IOSDevice width={402} height={874}>
      <div style={{
        height: "100%",
        background: "linear-gradient(180deg, #0A0C10 0%, #06080B 100%)",
        display: "flex", flexDirection: "column",
        fontFamily: '-apple-system, "SF Pro Text", system-ui, sans-serif',
        color: "var(--ink)",
        overflow: "hidden",
      }}>
        {/* Status bar */}
        <IOSStatusBar dark/>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflow: "auto", padding: "4px 20px 100px" }}>
          {/* Greeting */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 0 14px" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "var(--ink-55)", letterSpacing: "-0.005em" }}>Wednesday · May 15</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.025em", marginTop: 2 }}>
                Good morning.
              </div>
            </div>
            <div style={{
              width: 36, height: 36, borderRadius: 999,
              background: "linear-gradient(135deg, oklch(0.78 0.07 60), oklch(0.65 0.09 30))",
              color: "#fff", fontSize: 12, fontWeight: 600,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.25)"
            }}>AK</div>
          </div>

          {/* Sync warning card */}
          <div style={{
            background: "var(--warn-soft)",
            border: "1px solid color-mix(in oklab, var(--warn) 20%, transparent)",
            borderRadius: 16,
            padding: "12px 14px",
            display: "flex", alignItems: "center", gap: 10,
            marginBottom: 14,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 999,
              background: "color-mix(in oklab, var(--warn) 15%, white)",
              color: "var(--warn)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0
            }}>
              <Icon size={14} d={<><path d="M12 3l10 17H2L12 3z"/><path d="M12 10v5M12 17v.5"/></>}/>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Conflict at 11:00 AM today</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>Investor sync (Outlook) overlaps press briefing (Gmail)</div>
            </div>
            <button style={{ background: "var(--accent)", color: "#0A0C10", border: "none", padding: "0 10px", height: 28, borderRadius: 8, fontSize: 12, fontWeight: 600 }}>Resolve</button>
          </div>

          {/* Protected schedule banner */}
          <div style={{
            background: "linear-gradient(135deg, oklch(0.20 0.05 265), oklch(0.13 0.02 270))",
            color: "#fff",
            borderRadius: 20,
            padding: "16px 18px",
            position: "relative",
            overflow: "hidden",
            marginBottom: 14,
            boxShadow: "var(--shadow-md)",
          }}>
            <div style={{ position: "absolute", inset: 0,
              background: "radial-gradient(70% 100% at 100% 0%, oklch(0.52 0.16 270 / 0.35) 0%, transparent 60%)" }}></div>
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, opacity: 0.8, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                <span style={{ color: "oklch(0.85 0.10 265)" }}><Icon size={11} d={<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" fill="currentColor"/>} fill="currentColor"/></span>
                <span>Today's protected schedule</span>
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.015em" }}>
                4.5 hours protected — including 2h of deep work after lunch.
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 12, fontSize: 11.5, opacity: 0.85 }}>
                <div><b style={{ opacity: 1 }}>9</b> events</div>
                <div style={{ opacity: 0.5 }}>·</div>
                <div><b style={{ opacity: 1 }}>3</b> AI blocks</div>
                <div style={{ opacity: 0.5 }}>·</div>
                <div><b style={{ opacity: 1 }}>2</b> mirrors</div>
              </div>
            </div>
          </div>

          {/* Next best action — AI suggestion */}
          <div style={{ fontSize: 11, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600, padding: "6px 4px" }}>Next best action</div>
          <div style={{
            background: "var(--surface)",
            border: "1px solid var(--hairline)",
            borderRadius: 16,
            padding: "14px",
            marginBottom: 14,
            boxShadow: "var(--shadow-sm)",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "var(--accent-soft)", border: "1px solid var(--accent-border)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)" }}>
                {Icons.brain}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.005em" }}>Hold 15:00 → 17:00 for deep work</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-55)", marginTop: 1 }}>Roadmap synthesis · 92% confidence</div>
              </div>
              <span style={{ color: "var(--accent)", marginTop: 4 }}>{Icons.sparkle}</span>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-70)", lineHeight: 1.5, marginBottom: 12 }}>
              You ship 3.4× more written work between 14:00–17:00. Calendar is clear, no travel needed.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ flex: 1, height: 38, borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--hairline)", color: "var(--ink-70)", fontSize: 13, fontWeight: 500 }}>Later</button>
              <button style={{ flex: 2, height: 38, borderRadius: 10, background: "var(--accent)", border: "1px solid var(--accent)", color: "#0A0C10", fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <span>{Icons.check}</span>
                <span>Approve & sync to 3 calendars</span>
              </button>
            </div>
          </div>

          {/* Today timeline */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px" }}>
            <div style={{ fontSize: 11, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Today</div>
            <div style={{ flex: 1, height: 1, background: "var(--hairline)" }}></div>
            <div style={{ fontSize: 11, color: "var(--ink-55)" }}>9 of 9 synced</div>
          </div>

          <div style={{
            background: "var(--surface)",
            border: "1px solid var(--hairline)",
            borderRadius: 16,
            overflow: "hidden",
            marginBottom: 14,
            boxShadow: "var(--shadow-sm)",
          }}>
            <TodayRow time="7:00" event={{ k: "real", p: "yahoo", t: "Pilates", a: "studio · 45m" }}/>
            <TodayRow time="8:30" event={{ k: "real", p: "gmail", t: "Founder office hours" }}/>
            <TodayRow time="10:00" event={{ k: "real", p: "outlook", t: "1:1 · Priya" }}/>
            <TodayRow time="11:00" event={{ k: "real", p: "outlook", t: "Investor sync · Felix", conflict: true }}/>
            <TodayRow time="11:30" event={{ k: "real", p: "gmail", t: "Press briefing · TC", conflict: true }} now/>
            <TodayRow time="13:00" event={{ k: "mirror", t: "Therapy hold" }}/>
            <TodayRow time="15:00" event={{ k: "ai", t: "Deep work · Roadmap" }}/>
            <TodayRow time="18:00" event={{ k: "real", p: "icloud", t: "Family dinner" }} last/>
          </div>

          {/* Sources strip */}
          <div style={{ fontSize: 11, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600, padding: "6px 4px" }}>Sources</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[["gmail", "Gmail", "ok"], ["outlook", "Outlook", "ok"], ["icloud", "iCloud", "warn"], ["yahoo", "Yahoo", "ok"]].map(([k, lab, st]) => (
              <div key={k} style={{
                flex: 1, background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 12,
                padding: "10px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4
              }}>
                <div>{ {gmail: Icons.pGmail, outlook: Icons.pOutlook, yahoo: Icons.pYahoo, icloud: Icons.pIcloud}[k] }</div>
                <div style={{ fontSize: 10, color: "var(--ink-55)" }}>{lab}</div>
                <span style={{ width: 6, height: 6, borderRadius: 999, background: st === "ok" ? "var(--good)" : "var(--warn)" }}></span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom nav glass bar */}
        <div style={{
          position: "absolute",
          left: 16, right: 16, bottom: 22,
          height: 64,
          borderRadius: 28,
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.10)",
          display: "flex", alignItems: "center", justifyContent: "space-around",
          padding: "0 10px",
        }}>
          <NavTabIos icon={Icons.dashboard} label="Today" active/>
          <NavTabIos icon={Icons.timeline} label="Week"/>
          <button style={{
            width: 48, height: 48, borderRadius: 999, border: "none",
            background: "linear-gradient(135deg, oklch(0.45 0.10 265), oklch(0.32 0.10 280))",
            color: "#fff",
            boxShadow: "0 4px 16px oklch(0.45 0.10 265 / 0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>{Icons.sparkle}</button>
          <NavTabIos icon={Icons.inbox} label="Inbox" badge="3"/>
          <NavTabIos icon={Icons.settings} label="Settings"/>
        </div>

        {/* Home indicator */}
        <div style={{ position: "absolute", left: "50%", bottom: 8, transform: "translateX(-50%)", width: 134, height: 5, borderRadius: 999, background: "var(--ink)" }}></div>
      </div>
    </IOSDevice>
  );
}

function NavTabIos({ icon, label, active, badge }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
      color: active ? "var(--accent)" : "var(--ink-55)",
      position: "relative",
      padding: "0 6px",
    }}>
      <div>{icon}</div>
      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "-0.005em" }}>{label}</div>
      {badge && (
        <div style={{ position: "absolute", top: -2, right: 0, background: "var(--danger)", color: "#fff", fontSize: 9, fontWeight: 700, width: 14, height: 14, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center" }}>{badge}</div>
      )}
    </div>
  );
}

function TodayRow({ time, event, now, last }) {
  const provColors = { gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)" };
  const tints = {
    gmail: "var(--gmail-soft)", outlook: "var(--outlook-soft)",
    yahoo: "var(--yahoo-soft)", icloud: "var(--icloud-soft)"
  };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "48px 1fr", borderTop: last ? "none" : undefined, borderBottom: last ? "none" : "1px solid var(--hairline)", padding: "10px 14px", alignItems: "center", gap: 10, position: "relative", background: now ? "oklch(0.99 0.01 25)" : "transparent" }}>
      <div style={{ fontSize: 11, fontVariantNumeric: "tabular-nums", color: now ? "var(--danger)" : "var(--ink-55)", fontWeight: now ? 600 : 500 }}>
        {time}
      </div>
      {event.k === "ai" ? (
        <div style={{
          background: "linear-gradient(180deg, var(--accent-tint), var(--accent-soft))",
          border: "1px dashed var(--accent-border)",
          borderRadius: 10,
          padding: "8px 10px",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ color: "var(--accent)" }}>{Icons.sparkle}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-ink)" }}>{event.t}</div>
            <div style={{ fontSize: 11, color: "var(--accent-ink)", opacity: 0.65 }}>AI block · synced to all</div>
          </div>
        </div>
      ) : event.k === "mirror" ? (
        <div className="cm-hatch" style={{
          background: "rgba(245,247,251,0.04)",
          border: "1px dashed var(--hairline-strong)",
          borderRadius: 10,
          padding: "8px 10px",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ color: "var(--ink-40)" }}>
            <Icon size={12} d={<><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></>}/>
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-70)" }}>Busy</div>
            <div style={{ fontSize: 11, color: "var(--ink-40)" }}>mirror · {event.t}</div>
          </div>
        </div>
      ) : (
        <div style={{
          background: tints[event.p], borderRadius: 10,
          padding: "8px 10px",
          borderLeft: `3px solid ${provColors[event.p]}`,
          border: "1px solid var(--hairline)",
          borderLeftWidth: 3, borderLeftColor: provColors[event.p],
          display: "flex", alignItems: "center", gap: 8,
          outline: event.conflict ? "1.5px solid var(--danger)" : "none",
          outlineOffset: event.conflict ? -1 : 0,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
              {event.conflict && <span style={{ color: "var(--danger)" }}>
                <Icon size={11} d={<path d="M12 3l10 17H2L12 3z" fill="currentColor"/>} fill="currentColor"/>
              </span>}
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.t}</span>
            </div>
            {event.a && <div style={{ fontSize: 11, color: "var(--ink-55)" }}>{event.a}</div>}
          </div>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: provColors[event.p] }}></span>
        </div>
      )}
    </div>
  );
}

window.IOSCompanion = IOSCompanion;
