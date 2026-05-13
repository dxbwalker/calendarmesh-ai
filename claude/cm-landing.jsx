// CalendarMesh AI — Landing / Login screen
// Premium founder SaaS, dark mode first.

function LogoMark({ size = 32 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.28,
      background: "linear-gradient(155deg, oklch(0.55 0.16 270), oklch(0.32 0.10 275))",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10), 0 8px 24px oklch(0.40 0.14 270 / 0.45)",
      position: "relative",
      flexShrink: 0,
    }}>
      <div style={{
        position: "absolute", inset: size * 0.18,
        background:
          `radial-gradient(circle at 50% 50%, #fff 0 ${size*0.045}px, transparent ${size*0.06}px) 0 0/${size*0.30}px ${size*0.30}px,
           radial-gradient(circle at 50% 50%, #fff 0 ${size*0.035}px, transparent ${size*0.05}px) ${size*0.15}px ${size*0.15}px/${size*0.30}px ${size*0.30}px`,
        opacity: 0.85,
        mixBlendMode: "screen",
      }}/>
    </div>
  );
}

function LandingNav() {
  return (
    <nav style={{
      display: "flex", alignItems: "center",
      padding: "20px 36px",
      borderBottom: "1px solid var(--hairline)",
      position: "relative", zIndex: 2,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <LogoMark size={28}/>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "-0.01em", fontSize: 16 }}>
          CalendarMesh<span style={{ color: "var(--ink-55)", fontWeight: 500 }}> AI</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, marginLeft: 48 }}>
        {["Product", "How it works", "Privacy", "Pricing", "Changelog"].map(l => (
          <div key={l} style={{ fontSize: 13, color: "var(--ink-70)", cursor: "default" }}>{l}</div>
        ))}
      </div>
      <div style={{ flex: 1 }}></div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button className="cm-btn is-ghost">Sign in</button>
        <button className="cm-btn is-accent">Start free trial<span style={{ marginLeft: 2 }}>→</span></button>
      </div>
    </nav>
  );
}

function ProviderLogo({ which, size = 18 }) {
  const map = {
    google: <svg width={size} height={size} viewBox="0 0 24 24"><path d="M22 12c0-.7-.06-1.4-.18-2H12v3.8h5.6c-.24 1.3-.97 2.4-2.07 3.13v2.6h3.36C20.85 17.65 22 15.07 22 12z" fill="#4285F4"/><path d="M12 22c2.8 0 5.16-.92 6.88-2.5l-3.36-2.6c-.93.62-2.12.98-3.52.98-2.7 0-4.99-1.82-5.81-4.27H2.74v2.68A10 10 0 0012 22z" fill="#34A853"/><path d="M6.19 13.6A6 6 0 015.88 12c0-.55.1-1.1.28-1.6V7.7H2.74A10 10 0 002 12c0 1.62.39 3.15 1.08 4.5l3.11-2.4 0-.5z" fill="#FBBC05"/><path d="M12 6.18c1.52 0 2.88.52 3.96 1.55l2.97-2.97C17.16 3.16 14.8 2 12 2A10 10 0 002.74 7.7l3.45 2.7C7.01 8 9.3 6.18 12 6.18z" fill="#EA4335"/></svg>,
    outlook: <svg width={size} height={size} viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="2" fill="#0078D4"/><ellipse cx="9.5" cy="12" rx="2.6" ry="3.2" fill="#fff"/><rect x="16" y="8" width="6" height="8" rx="1" fill="#50A0D9"/></svg>,
    yahoo: <svg width={size} height={size} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" fill="#6001D2"/><text x="12" y="16" textAnchor="middle" fontFamily="-apple-system" fontWeight="800" fontSize="11" fill="#fff">Y</text></svg>,
    icloud: <svg width={size} height={size} viewBox="0 0 24 24"><path d="M7 16h11a3 3 0 100-6 5 5 0 00-9.5-1A4 4 0 007 16z" fill="#fff" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2"/></svg>,
  };
  return map[which];
}

// Visual mock of the unified timeline floating on landing
function HeroPreview() {
  const events = [
    { d: 0, t: "Stand-up", k: "real", p: "outlook", top: 10, h: 30 },
    { d: 0, t: "Pilates", k: "real", p: "yahoo", top: 45, h: 24 },
    { d: 0, t: "Deep work", k: "ai", top: 75, h: 60 },

    { d: 1, t: "Northwind review", k: "real", p: "gmail", top: 16, h: 36 },
    { d: 1, t: "Busy", k: "mirror", top: 56, h: 32 },
    { d: 1, t: "Lunch · Maya", k: "real", p: "icloud", top: 95, h: 22 },

    { d: 2, t: "1:1 · Priya", k: "real", p: "outlook", top: 8, h: 26 },
    { d: 2, t: "Investor sync", k: "real", p: "outlook", top: 38, h: 30, conflict: true },
    { d: 2, t: "Press · TC", k: "real", p: "gmail", top: 42, h: 28, conflict: true, overlap: true },
    { d: 2, t: "Reading", k: "ai", top: 100, h: 28 },

    { d: 3, t: "All hands", k: "real", p: "outlook", top: 12, h: 30 },
    { d: 3, t: "Customer · Acme", k: "real", p: "gmail", top: 46, h: 26 },
    { d: 3, t: "Family pickup", k: "ai", top: 80, h: 36 },

    { d: 4, t: "Board prep", k: "real", p: "outlook", top: 14, h: 40 },
    { d: 4, t: "Eye doctor", k: "real", p: "icloud", top: 60, h: 24, priv: true },
    { d: 4, t: "Long run", k: "real", p: "yahoo", top: 92, h: 28 },
  ];

  const provColors = { gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)" };
  const provSoft = { gmail: "var(--gmail-soft)", outlook: "var(--outlook-soft)", yahoo: "var(--yahoo-soft)", icloud: "var(--icloud-soft)" };

  return (
    <div style={{
      position: "relative",
      borderRadius: 18,
      background: "var(--surface)",
      border: "1px solid var(--hairline)",
      boxShadow: "var(--shadow-lg)",
      padding: 18,
      overflow: "hidden",
    }}>
      {/* Subtle aurora behind */}
      <div style={{ position: "absolute", inset: -50, background: "radial-gradient(40% 50% at 50% 0%, oklch(0.50 0.16 270 / 0.18) 0%, transparent 60%)" }}/>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "-0.005em" }}>Mon — Fri · this week</div>
        <div className="cm-pill" style={{ background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent" }}>
          <span className="dot"></span> Every calendar synced
        </div>
        <div style={{ flex: 1 }}></div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "var(--ink-40)" }}>
          {[["gmail", "Gmail"], ["outlook", "Outlook"], ["yahoo", "Yahoo"], ["icloud", "iCloud"]].map(([k, n]) => (
            <div key={k} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 7, height: 7, borderRadius: 2, background: provColors[k] }}></span>{n}
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, height: 320 }}>
        {["Mon 13", "Tue 14", "Wed 15", "Thu 16", "Fri 17"].map((d, di) => (
          <div key={d} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 10.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>{d}</div>
            <div style={{ position: "relative", flex: 1, background: "var(--surface-2)", borderRadius: 8, border: "1px solid var(--hairline)" }}>
              {events.filter(e => e.d === di).map((e, i) => {
                const common = {
                  position: "absolute",
                  left: e.overlap ? "52%" : 4,
                  width: e.overlap || events.some(o => o !== e && o.d === e.d && o.overlap && Math.abs(o.top - e.top) < 15) ? "46%" : "calc(100% - 8px)",
                  top: `${e.top}px`, height: `${e.h}px`,
                  borderRadius: 5, padding: "3px 6px",
                  fontSize: 9.5, fontWeight: 600, color: "var(--ink)",
                  overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis",
                };
                if (e.k === "ai") return (
                  <div key={i} style={{ ...common,
                    background: "linear-gradient(180deg, var(--accent-tint), var(--accent-soft))",
                    border: "1px dashed var(--accent-border)",
                    color: "var(--accent-ink)",
                  }}>
                    <span style={{ color: "var(--accent)", marginRight: 3 }}>✦</span>{e.t}
                  </div>
                );
                if (e.k === "mirror") return (
                  <div key={i} className="cm-hatch" style={{ ...common,
                    background: "rgba(245,247,251,0.04)",
                    border: "1px dashed var(--hairline-strong)",
                    color: "var(--ink-55)",
                  }}>Busy</div>
                );
                return (
                  <div key={i} style={{ ...common,
                    background: provSoft[e.p],
                    borderLeft: `2px solid ${provColors[e.p]}`,
                    outline: e.conflict ? "1.5px solid var(--danger)" : "none",
                    outlineOffset: e.conflict ? -1 : 0,
                  }}>
                    {e.conflict && <span style={{ color: "var(--danger)", marginRight: 3 }}>!</span>}{e.t}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Floating callouts */}
      <div style={{
        position: "absolute", right: -10, top: 90,
        background: "var(--surface-2)",
        border: "1px solid var(--accent-border)",
        boxShadow: "var(--shadow-md), 0 0 0 4px var(--accent-soft)",
        borderRadius: 10, padding: "10px 12px",
        display: "flex", alignItems: "center", gap: 10,
        maxWidth: 240,
      }}>
        <span style={{ color: "var(--accent)" }}>✦</span>
        <div style={{ fontSize: 11.5 }}>
          <div style={{ fontWeight: 600 }}>Deep work · 2h proposed</div>
          <div style={{ color: "var(--ink-55)" }}>Thu, 09:00 — clearest of the week</div>
        </div>
      </div>
      <div style={{
        position: "absolute", left: -16, bottom: 90,
        background: "var(--surface-2)",
        border: "1px solid var(--hairline-strong)",
        boxShadow: "var(--shadow-md)",
        borderRadius: 10, padding: "10px 12px",
        display: "flex", alignItems: "center", gap: 10,
        maxWidth: 230,
      }}>
        <div className="cm-hatch" style={{ width: 18, height: 18, borderRadius: 4, background: "rgba(245,247,251,0.04)", border: "1px dashed var(--hairline-strong)" }}></div>
        <div style={{ fontSize: 11.5 }}>
          <div style={{ fontWeight: 600 }}>Therapy · mirror created</div>
          <div style={{ color: "var(--ink-55)" }}>Outlook now shows Busy. Title hidden.</div>
        </div>
      </div>
    </div>
  );
}

function FeatureLine({ icon, color, title, body }) {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <div style={{
        width: 32, height: 32, flexShrink: 0,
        borderRadius: 9,
        background: `color-mix(in oklab, ${color} 18%, transparent)`,
        color: color,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.005em" }}>{title}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-55)", marginTop: 3, lineHeight: 1.5 }}>{body}</div>
      </div>
    </div>
  );
}

function Landing() {
  return (
    <div className="cm" data-screen-label="00 Landing" style={{ width: "100%", height: "100%", background: "var(--bg)", overflow: "auto", position: "relative" }}>
      {/* Aurora */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: `radial-gradient(60% 40% at 50% 0%, oklch(0.45 0.16 270 / 0.20) 0%, transparent 60%),
                     radial-gradient(40% 30% at 100% 30%, oklch(0.55 0.12 200 / 0.10) 0%, transparent 60%),
                     radial-gradient(40% 30% at 0% 50%, oklch(0.55 0.12 310 / 0.08) 0%, transparent 60%)` }}/>
      <div className="cm-grid-bg" style={{ position: "absolute", inset: 0, opacity: 0.4, pointerEvents: "none" }}/>

      <div style={{ position: "relative", zIndex: 1 }}>
        <LandingNav/>

        {/* Hero */}
        <div style={{ padding: "72px 56px 32px", textAlign: "center", maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px",
            background: "var(--accent-tint)", border: "1px solid var(--accent-border)", borderRadius: 999,
            fontSize: 12, color: "var(--accent-ink)", letterSpacing: "-0.005em" }}>
            <span style={{ color: "var(--accent)" }}>✦</span>
            <span>New · AI Time Coach beta · for 500 founders</span>
            <span style={{ color: "var(--ink-40)" }}>→</span>
          </div>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: 64, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.02,
            margin: "20px 0 0",
            textWrap: "balance",
          }}>
            Sync every calendar.<br/>
            <span style={{
              background: "linear-gradient(90deg, oklch(0.85 0.14 270), oklch(0.70 0.18 230))",
              WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Protect every hour.</span>
          </h1>
          <p style={{
            fontSize: 17.5, color: "var(--ink-55)",
            maxWidth: 660, margin: "20px auto 0", lineHeight: 1.55,
            textWrap: "pretty",
          }}>
            CalendarMesh AI keeps every calendar in sync — Gmail, Outlook, Yahoo, iCloud,
            or any ICS feed — then uses AI to protect time for deep work, health,
            family, and recovery.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 28 }}>
            <button className="cm-btn is-accent is-xl">Start free trial<span style={{ marginLeft: 4 }}>→</span></button>
            <button className="cm-btn is-xl">Watch 90-sec demo</button>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-40)", marginTop: 14 }}>
            14-day Founder trial · no card required · cancel anytime
          </div>
        </div>

        {/* Hero preview + sign in */}
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 24, padding: "24px 56px 80px", maxWidth: 1280, margin: "0 auto" }}>
          <HeroPreview/>

          {/* Sign-in card */}
          <div className="cm-card" style={{ padding: 26, display: "flex", flexDirection: "column", gap: 16, alignSelf: "flex-start" }}>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, letterSpacing: "-0.015em" }}>Sign in to CalendarMesh AI</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-55)", marginTop: 4 }}>Continue with the account you used to connect your calendars.</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                ["google", "Continue with Google"],
                ["outlook", "Continue with Microsoft"],
                ["icloud", "Continue with Apple"],
              ].map(([k, lab]) => (
                <button key={k} className="cm-btn is-lg" style={{ width: "100%", justifyContent: "center", gap: 8 }}>
                  <ProviderLogo which={k}/>
                  <span>{lab}</span>
                </button>
              ))}
            </div>

            <div className="cm-divider">or with email</div>

            <div>
              <label className="cm-label">Work email</label>
              <input className="cm-input" defaultValue="anya@calendarmesh.ai" placeholder="you@company.com"/>
            </div>
            <button className="cm-btn is-accent is-lg" style={{ width: "100%", justifyContent: "center" }}>
              Send sign-in link
            </button>

            <div style={{ fontSize: 11.5, color: "var(--ink-40)", textAlign: "center", lineHeight: 1.5 }}>
              By continuing you agree to our Terms and Privacy. We read availability only — never message bodies or attendees.
            </div>
          </div>
        </div>

        {/* How it works */}
        <div style={{ padding: "0 56px 80px", maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24, marginBottom: 28 }}>
            <div style={{ flex: 1 }}>
              <div className="cm-divider" style={{ justifyContent: "flex-start", marginBottom: 10 }}>
                <span></span><span>The CalendarMesh promise</span><span style={{ flex: 1 }}></span>
              </div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, letterSpacing: "-0.025em", fontWeight: 600, margin: 0, maxWidth: 720, lineHeight: 1.1 }}>
                Every calendar you keep. One truthful availability.
              </h2>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <FeatureLine
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6h7M6 8.5v7M18 8.5v7M8.5 18h7"/></svg>}
              color="var(--accent)"
              title="Connect anything with a calendar"
              body="Gmail, Outlook, Yahoo, and iCloud via native OAuth. Any other source — university, gym, partner's calendar, on-call rotation — via standard ICS feed."
            />
            <FeatureLine
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 12h4l2-7 4 14 2-7h6"/></svg>}
              color="var(--good)"
              title="Detect unsynced availability automatically"
              body="When a meeting exists in one calendar but doesn't block the others, it lands in your Sync Inbox."
            />
            <FeatureLine
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>}
              color="var(--ink)"
              title="Privacy-safe mirror busy blocks"
              body="Mirrors carry only a title of “Busy”. Attendees, links, and event bodies never leave their source."
            />
            <FeatureLine
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" fill="currentColor" stroke="none"/></svg>}
              color="oklch(0.78 0.13 200)"
              title="AI Time Coach with explainable blocks"
              body="Every recommendation cites your history: focus dips, sleep debt, meeting density. Accept or reject in one click."
            />
          </div>
        </div>

        {/* Logos / trust */}
        <div style={{ padding: "0 56px 60px", maxWidth: 1280, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-40)", letterSpacing: "0.10em", textTransform: "uppercase", fontWeight: 600, marginBottom: 18 }}>
            Used by founders at
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 48, flexWrap: "wrap", opacity: 0.55 }}>
            {["Northwind", "Atlas Robotics", "Felix Capital", "Ember", "Stagebound", "Acme Cloud"].map(n => (
              <div key={n} style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17, letterSpacing: "-0.01em" }}>{n}</div>
            ))}
          </div>
        </div>

        <div style={{ height: 24 }}></div>

        {/* Footer */}
        <div style={{ borderTop: "1px solid var(--hairline)", padding: "24px 56px", display: "flex", alignItems: "center", gap: 16, fontSize: 12, color: "var(--ink-55)" }}>
          <LogoMark size={22}/>
          <div>© 2026 CalendarMesh, Inc.</div>
          <div style={{ flex: 1 }}></div>
          <div>Privacy</div><div>Terms</div><div>Status · all systems normal</div>
        </div>
      </div>
    </div>
  );
}

window.Landing = Landing;
window.LogoMark = LogoMark;
window.ProviderLogo = ProviderLogo;
