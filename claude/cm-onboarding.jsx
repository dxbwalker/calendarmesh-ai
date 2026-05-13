// CalendarMesh AI — Onboarding (4-step interactive)

function Stepper({ step, steps }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 32 }}>
      {steps.map((s, i) => {
        const done = i < step, current = i === step;
        return (
          <React.Fragment key={s}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 26, height: 26, borderRadius: 999,
                background: done ? "var(--accent)" : current ? "transparent" : "transparent",
                border: done ? "1px solid var(--accent)" : current ? "1.5px solid var(--accent)" : "1px solid var(--hairline-strong)",
                color: done ? "#0A0C10" : current ? "var(--accent)" : "var(--ink-40)",
                fontSize: 11.5, fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{done ? "✓" : i + 1}</div>
              <div style={{ fontSize: 12.5, fontWeight: current ? 600 : 500, color: current ? "var(--ink)" : done ? "var(--ink-70)" : "var(--ink-40)" }}>{s}</div>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 1, background: done ? "var(--accent)" : "var(--hairline)", margin: "0 14px", opacity: done ? 0.6 : 1 }}></div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function ProviderCard({ provider, name, email, status, lastSync, onConnect, onDisconnect, onReconnect }) {
  // status: "idle" | "connecting" | "connected" | "error"
  const statusMeta = {
    idle: { dot: "var(--ink-40)", label: "Not connected" },
    connecting: { dot: "var(--accent)", label: "Connecting…" },
    connected: { dot: "var(--good)", label: "Connected" },
    error: { dot: "var(--danger)", label: "Authentication expired" },
  }[status];
  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid " + (status === "connected" ? "var(--good-soft)" : status === "error" ? "var(--danger-soft)" : "var(--hairline)"),
      borderRadius: 14,
      padding: 18,
      display: "flex", alignItems: "center", gap: 16,
      transition: "all .2s",
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 11,
        background: "var(--surface-2)",
        display: "flex", alignItems: "center", justifyContent: "center",
        border: "1px solid var(--hairline)",
        flexShrink: 0,
      }}>
        <ProviderLogo which={provider} size={22}/>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.005em" }}>{name}</div>
          {status === "connected" && <span className="cm-pill" style={{ background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent", height: 18, fontSize: 10.5 }}><span className="dot"></span>Connected</span>}
          {status === "error" && <span className="cm-pill" style={{ background: "var(--danger-soft)", color: "var(--danger)", borderColor: "transparent", height: 18, fontSize: 10.5 }}><span className="dot"></span>Re-auth</span>}
        </div>
        <div style={{ fontSize: 12, color: "var(--ink-55)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {email || `Sign in to import calendars`}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 11, color: "var(--ink-40)" }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: statusMeta.dot }}></span>
          <span>{statusMeta.label}</span>
          {status === "connected" && lastSync && <><span style={{ color: "var(--ink-25)" }}>·</span><span>Last sync {lastSync}</span></>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {status === "idle" && <button className="cm-btn" onClick={onConnect}>Connect</button>}
        {status === "connecting" && (
          <button className="cm-btn" disabled>
            <span style={{
              display: "inline-block", width: 12, height: 12, border: "2px solid currentColor", borderTopColor: "transparent",
              borderRadius: 999, animation: "cmspin .8s linear infinite", marginRight: 4
            }}></span>
            Connecting…
          </button>
        )}
        {status === "connected" && (<>
          <button className="cm-btn is-ghost" onClick={onReconnect}>Reconnect</button>
          <button className="cm-btn is-ghost" style={{ color: "var(--danger)" }} onClick={onDisconnect}>Disconnect</button>
        </>)}
        {status === "error" && <button className="cm-btn is-accent" onClick={onReconnect}>Reconnect</button>}
      </div>
    </div>
  );
}

// Spinner keyframe injection
if (typeof document !== "undefined" && !document.getElementById("cm-spin-style")) {
  const s = document.createElement("style");
  s.id = "cm-spin-style";
  s.textContent = "@keyframes cmspin { to { transform: rotate(360deg); } }";
  document.head.appendChild(s);
}

function RadioCard({ checked, onClick, title, body, badge, icon }) {
  return (
    <div onClick={onClick} style={{
      background: checked ? "var(--accent-tint)" : "var(--surface)",
      border: "1px solid " + (checked ? "var(--accent-border)" : "var(--hairline)"),
      borderRadius: 14,
      padding: 16,
      display: "flex", alignItems: "flex-start", gap: 14,
      cursor: "pointer",
      transition: "all .15s",
      position: "relative",
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: 999,
        border: "1.5px solid " + (checked ? "var(--accent)" : "var(--hairline-strong)"),
        background: checked ? "var(--accent)" : "transparent",
        flexShrink: 0, marginTop: 2,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {checked && <div style={{ width: 6, height: 6, borderRadius: 999, background: "#0A0C10" }}></div>}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {icon && <span style={{ color: checked ? "var(--accent)" : "var(--ink-55)" }}>{icon}</span>}
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.005em" }}>{title}</div>
          {badge && <span className="cm-pill" style={{ background: "var(--surface-2)", borderColor: "var(--hairline)", height: 18, fontSize: 10.5 }}>{badge}</span>}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--ink-55)", marginTop: 4, lineHeight: 1.5 }}>{body}</div>
      </div>
    </div>
  );
}

function ToggleCard({ on, onToggle, title, body, icon, time, color }) {
  return (
    <div style={{
      background: on ? "var(--surface-2)" : "var(--surface)",
      border: "1px solid " + (on ? "var(--hairline-strong)" : "var(--hairline)"),
      borderRadius: 12,
      padding: "14px 16px",
      display: "flex", alignItems: "center", gap: 14,
      transition: "all .15s",
    }}>
      <div style={{
        width: 36, height: 36, flexShrink: 0,
        borderRadius: 10,
        background: on ? `color-mix(in oklab, ${color} 20%, transparent)` : "var(--surface-2)",
        color: on ? color : "var(--ink-55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        border: "1px solid var(--hairline)",
      }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-55)", marginTop: 2 }}>{body}</div>
      </div>
      <div style={{ fontSize: 11.5, color: "var(--ink-55)", fontVariantNumeric: "tabular-nums" }}>{time}</div>
      <div className={"cm-switch " + (on ? "is-on" : "")} onClick={onToggle}></div>
    </div>
  );
}

function Onboarding() {
  const [step, setStep] = React.useState(0);
  const [accounts, setAccounts] = React.useState({
    google1: { status: "connected", email: "anya@calendarmesh.ai", lastSync: "2 min ago" },
    google2: { status: "idle", email: null, lastSync: null },
    outlook: { status: "connecting", email: "anya.k@acmecorp.com", lastSync: null },
    yahoo:   { status: "idle", email: null, lastSync: null },
    icloud:  { status: "idle", email: null, lastSync: null },
  });
  const [syncMode, setSyncMode] = React.useState("mirror");
  const [primary, setPrimary] = React.useState("google1");
  const [blocks, setBlocks] = React.useState({ deep: true, fitness: true, reading: false, sleep: true, family: true, recovery: false });

  // Simulate the "connecting" account finishing
  React.useEffect(() => {
    const t = setTimeout(() => {
      setAccounts(a => ({ ...a, outlook: { ...a.outlook, status: "connected", lastSync: "just now" } }));
    }, 2200);
    return () => clearTimeout(t);
  }, []);

  function startConnect(key, mockEmail) {
    setAccounts(a => ({ ...a, [key]: { ...a[key], status: "connecting", email: mockEmail } }));
    setTimeout(() => {
      setAccounts(a => ({ ...a, [key]: { status: "connected", email: mockEmail, lastSync: "just now" } }));
    }, 1500);
  }
  function disconnect(key) {
    setAccounts(a => ({ ...a, [key]: { status: "idle", email: null, lastSync: null } }));
  }

  const connectedCount = Object.values(accounts).filter(a => a.status === "connected").length;
  const steps = ["Connect calendars", "Choose sync mode", "Primary calendar", "AI time blocks"];

  return (
    <div className="cm" data-screen-label={"01b Onboarding · " + steps[step]} style={{ width: "100%", height: "100%", background: "var(--bg)", overflow: "auto", position: "relative", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: `radial-gradient(40% 30% at 80% -10%, oklch(0.45 0.16 270 / 0.18) 0%, transparent 60%)` }}/>

      {/* Top brand bar */}
      <div style={{ position: "relative", padding: "18px 32px", borderBottom: "1px solid var(--hairline)", display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark size={28}/>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "-0.01em", fontSize: 15.5 }}>
            CalendarMesh<span style={{ color: "var(--ink-55)", fontWeight: 500 }}> AI</span>
          </div>
          <div style={{ marginLeft: 14, fontSize: 12, color: "var(--ink-40)" }}>Welcome, Anya</div>
        </div>
        <div style={{ flex: 1 }}></div>
        <button className="cm-btn is-ghost">Save & finish later</button>
      </div>

      {/* Content */}
      <div style={{ position: "relative", flex: 1, padding: "40px 56px", maxWidth: 900, width: "100%", margin: "0 auto" }}>
        <Stepper step={step} steps={steps}/>

        {step === 0 && (<>
          <h1 className="cm-h1" style={{ fontSize: 28 }}>Connect your calendars</h1>
          <p className="cm-sub">CalendarMesh reads availability from each provider. We only write back when you approve a mirror block or AI suggestion — never on your behalf without explicit consent.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
            <ProviderCard provider="google" name="Google Calendar · Personal" email={accounts.google1.email}
              status={accounts.google1.status} lastSync={accounts.google1.lastSync}
              onDisconnect={() => disconnect("google1")} onReconnect={() => startConnect("google1", accounts.google1.email)}/>
            <ProviderCard provider="google" name="Google Calendar · Work" email={accounts.google2.email}
              status={accounts.google2.status} lastSync={accounts.google2.lastSync}
              onConnect={() => startConnect("google2", "anya@northwind.io")}/>
            <ProviderCard provider="outlook" name="Outlook / Hotmail" email={accounts.outlook.email}
              status={accounts.outlook.status} lastSync={accounts.outlook.lastSync}
              onConnect={() => startConnect("outlook", "anya.k@acmecorp.com")}
              onDisconnect={() => disconnect("outlook")} onReconnect={() => startConnect("outlook", accounts.outlook.email)}/>
            <ProviderCard provider="yahoo" name="Yahoo Calendar" email={accounts.yahoo.email}
              status={accounts.yahoo.status} lastSync={accounts.yahoo.lastSync}
              onConnect={() => startConnect("yahoo", "ak.kapoor@yahoo.com")}
              onDisconnect={() => disconnect("yahoo")} onReconnect={() => startConnect("yahoo", accounts.yahoo.email)}/>
            <ProviderCard provider="icloud" name="iCloud Calendar" email={accounts.icloud.email}
              status={accounts.icloud.status} lastSync={accounts.icloud.lastSync}
              onConnect={() => startConnect("icloud", "anya@me.com")}
              onDisconnect={() => disconnect("icloud")} onReconnect={() => startConnect("icloud", accounts.icloud.email)}/>
          </div>
          <div style={{ marginTop: 18, padding: "12px 14px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 10, display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "var(--ink-55)" }}>
            <span style={{ color: "var(--ink-40)" }}>+</span>
            <span>Add a manual ICS feed (university, gym, school) — supports any iCalendar URL.</span>
            <div style={{ flex: 1 }}></div>
            <button className="cm-btn" style={{ height: 28, fontSize: 12 }}>Add ICS URL</button>
          </div>
        </>)}

        {step === 1 && (<>
          <h1 className="cm-h1" style={{ fontSize: 28 }}>How should we sync?</h1>
          <p className="cm-sub">Pick the model that matches your privacy comfort. You can change this anytime.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
            <RadioCard checked={syncMode === "mirror"} onClick={() => setSyncMode("mirror")}
              title="Mirror busy blocks · recommended"
              body='Cross-calendar mirrors show only "Busy". Titles, attendees, links never leave their source. Best for founders mixing work and personal.'
              badge="Privacy-safe"/>
            <RadioCard checked={syncMode === "full"} onClick={() => setSyncMode("full")}
              title="Full event mirror"
              body="Copy event titles and attendees across calendars. Useful when teammates need to see what you're in."
              badge="Less private"/>
            <RadioCard checked={syncMode === "smart"} onClick={() => setSyncMode("smart")}
              title="Smart per-rule"
              body='Use rules: e.g. "from iCloud → mirror Busy only" but "from work Gmail → mirror with title to work Outlook."'
              badge="Most control"/>
          </div>
          <div style={{ marginTop: 24, padding: 16, borderRadius: 12, background: "var(--surface)", border: "1px solid var(--hairline)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Preview · how a mirror will look</div>
              <div style={{ flex: 1 }}></div>
              <div style={{ fontSize: 11.5, color: "var(--ink-40)" }}>Outlook receiver-side</div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 12px", background: "var(--surface-2)", border: "1px solid var(--hairline)", borderRadius: 10 }}>
              <div style={{ width: 60, fontSize: 11, color: "var(--ink-55)", fontVariantNumeric: "tabular-nums" }}>14:30<br/>15:30</div>
              <div className="cm-hatch" style={{ flex: 1, padding: "8px 12px", borderRadius: 8, background: "rgba(245,247,251,0.04)", border: "1px dashed var(--hairline-strong)" }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{syncMode === "full" ? "Therapy" : "Busy"}</div>
                <div style={{ fontSize: 11, color: "var(--ink-55)" }}>{syncMode === "full" ? "synced from iCloud" : "mirror · no title leaked"}</div>
              </div>
            </div>
          </div>
        </>)}

        {step === 2 && (<>
          <h1 className="cm-h1" style={{ fontSize: 28 }}>Which calendar is your primary?</h1>
          <p className="cm-sub">AI-suggested blocks (deep work, fitness, etc.) will be created in your primary calendar and mirrored to the rest.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
            {[
              ["google1", "Google · Personal", "anya@calendarmesh.ai", "google"],
              ["google2", "Google · Work · Northwind", "anya@northwind.io", "google"],
              ["outlook", "Outlook · Acme Corp", "anya.k@acmecorp.com", "outlook"],
              ["icloud", "iCloud", "anya@me.com", "icloud"],
            ].map(([k, name, email, prov]) => (
              <RadioCard key={k} checked={primary === k} onClick={() => setPrimary(k)}
                title={name} body={email}
                icon={<ProviderLogo which={prov === "google" ? "google" : prov} size={16}/>}
                badge={accounts[k]?.status === "connected" ? null : "Not connected"}/>
            ))}
          </div>
        </>)}

        {step === 3 && (<>
          <h1 className="cm-h1" style={{ fontSize: 28 }}>Which time blocks should AI protect?</h1>
          <p className="cm-sub">We'll find the best slot for each, every Sunday. You'll approve every block before it goes on your calendar.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
            <ToggleCard on={blocks.deep} onToggle={() => setBlocks(b => ({...b, deep: !b.deep}))}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 5a3 3 0 013 3v8a3 3 0 11-3-3"/><path d="M15 5a3 3 0 013 3v8a3 3 0 11-3-3"/></svg>}
              color="oklch(0.78 0.13 265)" title="Deep work" body="2-hour blocks for your highest-priority output" time="10h / week"/>
            <ToggleCard on={blocks.fitness} onToggle={() => setBlocks(b => ({...b, fitness: !b.fitness}))}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>}
              color="oklch(0.78 0.13 145)" title="Fitness" body="Cardio, strength, or mobility — your call" time="4h / week"/>
            <ToggleCard on={blocks.reading} onToggle={() => setBlocks(b => ({...b, reading: !b.reading}))}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/></svg>}
              color="oklch(0.78 0.10 60)" title="Reading" body="Mostly evenings, before sleep" time="3h / week"/>
            <ToggleCard on={blocks.sleep} onToggle={() => setBlocks(b => ({...b, sleep: !b.sleep}))}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/></svg>}
              color="oklch(0.72 0.10 295)" title="Sleep window" body="Lights-out by 22:15. Auto-decline late meetings." time="56h / week"/>
            <ToggleCard on={blocks.family} onToggle={() => setBlocks(b => ({...b, family: !b.family}))}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/></svg>}
              color="oklch(0.74 0.16 25)" title="Family" body="Pickups, dinners, weekend mornings" time="8h / week"/>
            <ToggleCard on={blocks.recovery} onToggle={() => setBlocks(b => ({...b, recovery: !b.recovery}))}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 8h13v6a4 4 0 01-4 4H8a4 4 0 01-4-4V8z"/><path d="M17 10h2a2 2 0 010 4h-2"/></svg>}
              color="oklch(0.78 0.08 195)" title="Recovery" body="Slow mornings after high-meeting weeks" time="2h / week"/>
          </div>
        </>)}
      </div>

      {/* Footer actions */}
      <div style={{ position: "relative", padding: "16px 32px", borderTop: "1px solid var(--hairline)", display: "flex", alignItems: "center", background: "var(--bg)" }}>
        <div style={{ fontSize: 12, color: "var(--ink-55)" }}>
          {step === 0 ? `${connectedCount} of 5 calendars connected · we recommend at least 2.` :
           step === 1 ? `Sync mode: ${syncMode === "mirror" ? "Mirror Busy only (recommended)" : syncMode === "full" ? "Full event mirror" : "Smart per-rule"}` :
           step === 2 ? `Primary: ${ {google1:"Google Personal", google2:"Google Work", outlook:"Outlook Acme", icloud:"iCloud"}[primary] }` :
           `${Object.values(blocks).filter(Boolean).length} of 6 block types enabled`}
        </div>
        <div style={{ flex: 1 }}></div>
        <button className="cm-btn" disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>Back</button>
        <div style={{ width: 8 }}></div>
        {step < 3 ? (
          <button className="cm-btn is-accent" onClick={() => setStep(s => s + 1)} disabled={step === 0 && connectedCount < 1}>
            Continue<span style={{ marginLeft: 4 }}>→</span>
          </button>
        ) : (
          <button className="cm-btn is-accent">Finish setup<span style={{ marginLeft: 4 }}>→</span></button>
        )}
      </div>
    </div>
  );
}

window.Onboarding = Onboarding;
