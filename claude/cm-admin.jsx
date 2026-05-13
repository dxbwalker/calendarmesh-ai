// CalendarMesh AI — Admin · Customers + Customer detail
// Important: Admin sees metadata + sync health only. Never private event titles.

function AdminSidebar({ active }) {
  const items = [
    ["Customers", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0112 0"/><path d="M17 11a3 3 0 100-6"/><path d="M15 20a6 6 0 016-6"/></svg>],
    ["Subscriptions", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 11h18M7 16h4"/></svg>],
    ["Sync health", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 12h4l2-7 4 14 2-7h6"/></svg>],
    ["Connector errors", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3l10 17H2L12 3z"/><path d="M12 10v4M12 17v.5"/></svg>],
    ["Audit logs", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>],
    ["Plans & pricing", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 1v22"/><path d="M17 5H9.5A3.5 3.5 0 109.5 12h5a3.5 3.5 0 110 7H6"/></svg>],
    ["Feature flags", <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 3v18"/><path d="M4 4h12l-2 4 2 4H4"/></svg>],
  ];
  return (
    <aside className="cm-side">
      <div className="cm-side-brand">
        <LogoMark size={26}/>
        <div className="cm-side-name">CalendarMesh<em> · Admin</em></div>
      </div>
      <nav className="cm-nav">
        <div className="cm-nav-group">Platform</div>
        {items.map(([name, ic]) => (
          <div key={name} className={"cm-nav-item" + (name === active ? " is-active" : "")}>
            <span className="ic">{ic}</span>
            <span>{name}</span>
          </div>
        ))}
      </nav>
      <div style={{ marginTop: "auto", padding: "12px", background: "var(--surface-2)", border: "1px solid var(--hairline)", borderRadius: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: 999, background: "var(--good)" }}></div>
          <div style={{ fontSize: 11.5, fontWeight: 600 }}>Platform status</div>
        </div>
        <div style={{ fontSize: 11, color: "var(--ink-55)", lineHeight: 1.5 }}>
          Google · OK · 124ms p50<br/>
          MS Graph · OK · 218ms p50<br/>
          iCloud CalDAV · degraded
        </div>
      </div>
    </aside>
  );
}

function StatusDot({ status }) {
  const c = status === "active" ? "var(--good)" : status === "trial" ? "var(--accent)" : status === "past_due" ? "var(--warn)" : status === "cancelled" ? "var(--ink-40)" : "var(--danger)";
  return <span style={{ width: 6, height: 6, borderRadius: 999, background: c, display: "inline-block" }}></span>;
}

function HealthBar({ score }) {
  const color = score >= 85 ? "var(--good)" : score >= 65 ? "var(--warn)" : "var(--danger)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 60, height: 4, background: "var(--ink-10)", borderRadius: 999, overflow: "hidden" }}>
        <div style={{ width: `${score}%`, height: "100%", background: color, borderRadius: 999 }}></div>
      </div>
      <div style={{ fontSize: 12, color: "var(--ink-70)", fontVariantNumeric: "tabular-nums", width: 28 }}>{score}</div>
    </div>
  );
}

function MiniProviders({ list }) {
  return (
    <div style={{ display: "flex", gap: -4 }}>
      {list.map((p, i) => (
        <div key={i} style={{
          width: 22, height: 22, borderRadius: 6,
          background: "var(--surface-2)", border: "1px solid var(--hairline)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginLeft: i === 0 ? 0 : -6, zIndex: 10 - i,
        }}>
          <ProviderLogo which={p} size={12}/>
        </div>
      ))}
    </div>
  );
}

function Admin() {
  const customers = [
    { name: "Anya Kapoor", company: "CalendarMesh AI · Founder", email: "anya@calendarmesh.ai", plan: "Founder", status: "active", providers: ["google", "google", "outlook", "yahoo", "icloud"], pending: 12, last: "2 min ago", health: 84 },
    { name: "Marcus Lim", company: "Northwind Labs", email: "marcus@northwind.io", plan: "Team", status: "active", providers: ["google", "outlook"], pending: 3, last: "just now", health: 96, seats: 8 },
    { name: "Priya Shah", company: "Atlas Robotics", email: "priya@atlas.ro", plan: "Team", status: "active", providers: ["google", "outlook", "icloud"], pending: 0, last: "1 min ago", health: 100, seats: 24 },
    { name: "Felix Hartman", company: "Felix Capital", email: "felix@felixcap.com", plan: "Founder", status: "active", providers: ["outlook", "icloud"], pending: 7, last: "14 min ago", health: 78 },
    { name: "Maya Chen", company: "Ember Health", email: "maya@ember.health", plan: "Founder", status: "trial", providers: ["google", "yahoo", "icloud"], pending: 22, last: "3 hr ago", health: 52, trial_days: 9 },
    { name: "Ravi Iyer", company: "Stagebound", email: "ravi@stagebound.io", plan: "Founder", status: "past_due", providers: ["google", "outlook"], pending: 41, last: "2 days ago", health: 24 },
    { name: "Olu Adebayo", company: "Acme Cloud", email: "olu@acme.cloud", plan: "Team", status: "active", providers: ["google", "outlook", "yahoo"], pending: 1, last: "5 min ago", health: 92, seats: 12 },
    { name: "Sara Park", company: "Park & Co.", email: "sara@park.co", plan: "Free", status: "active", providers: ["google", "icloud"], pending: 0, last: "yesterday", health: 100 },
    { name: "Diego Vázquez", company: "Loma Studio", email: "diego@loma.studio", plan: "Founder", status: "cancelled", providers: [], pending: 0, last: "May 2", health: 0 },
  ];

  return (
    <div className="cm cm-screen" data-screen-label="07 Admin · Customers">
      <AdminSidebar active="Customers"/>
      <main className="cm-main">
        <div className="cm-topbar">
          <div className="cm-crumb">Platform <span style={{ margin: "0 8px", color: "var(--ink-25)" }}>/</span> <b>Customers</b></div>
          <div className="cm-topbar-spacer"></div>
          <div className="cm-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            <span>Search customers…</span>
          </div>
          <button className="cm-btn">Export CSV</button>
          <div className="cm-avatar" style={{ background: "linear-gradient(135deg, oklch(0.55 0.10 200), oklch(0.40 0.10 240))" }}>OP</div>
        </div>

        <div className="cm-content">
          {/* Top stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
            <AdminStat label="Customers" value="2,147" trend="+38 this week" tone="good"/>
            <AdminStat label="MRR" value="$48.6K" trend="+6.2% MoM" tone="good"/>
            <AdminStat label="Active syncs · 24h" value="412,309"/>
            <AdminStat label="Connector errors · 24h" value="84" trend="iCloud CalDAV" tone="warn"/>
            <AdminStat label="Median sync health" value="91" trend="↑ 3" tone="good"/>
          </div>

          {/* Customers table */}
          <div className="cm-card" style={{ overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: "1px solid var(--hairline)" }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>All customers</div>
              <span style={{ fontSize: 12, color: "var(--ink-40)" }}>2,147</span>
              <div style={{ flex: 1 }}></div>
              <FilterChip label="All" active count={2147}/>
              <FilterChip label="Active" count={1892}/>
              <FilterChip label="Trial" count={167}/>
              <FilterChip label="Past due" count={62}/>
              <FilterChip label="Cancelled" count={26}/>
              <div style={{ width: 1, height: 18, background: "var(--hairline)", margin: "0 4px" }}></div>
              <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>Sort: <b style={{ color: "var(--ink)", fontWeight: 600 }}>Health ↑</b></div>
            </div>
            <table className="cm-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Calendars</th>
                  <th style={{ textAlign: "right" }}>Pending</th>
                  <th>Last sync</th>
                  <th>Health</th>
                  <th style={{ textAlign: "right" }}></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 30, height: 30, borderRadius: 999,
                          background: ["linear-gradient(135deg, oklch(0.65 0.13 60), oklch(0.50 0.12 30))",
                                       "linear-gradient(135deg, oklch(0.62 0.12 200), oklch(0.40 0.12 240))",
                                       "linear-gradient(135deg, oklch(0.62 0.14 310), oklch(0.40 0.13 280))",
                                       "linear-gradient(135deg, oklch(0.62 0.13 150), oklch(0.40 0.12 170))"][i % 4],
                          color: "#fff", fontSize: 11, fontWeight: 600,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>{c.name.split(" ").map(s => s[0]).join("")}</div>
                        <div>
                          <div style={{ color: "var(--ink)", fontWeight: 500, fontSize: 13 }}>{c.name}</div>
                          <div style={{ color: "var(--ink-55)", fontSize: 11.5 }}>{c.company}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="cm-pill" style={{ background: c.plan === "Team" ? "oklch(0.30 0.10 200 / 0.30)" : c.plan === "Founder" ? "var(--accent-tint)" : "var(--surface-2)", color: c.plan === "Team" ? "oklch(0.85 0.10 200)" : c.plan === "Founder" ? "var(--accent-ink)" : "var(--ink-55)", borderColor: "transparent" }}>
                        {c.plan}{c.seats ? ` · ${c.seats}` : ""}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-70)" }}>
                        <StatusDot status={c.status}/>
                        {c.status === "active" ? "Active" : c.status === "trial" ? `Trial · ${c.trial_days}d left` : c.status === "past_due" ? "Past due" : c.status === "cancelled" ? "Cancelled" : c.status}
                      </span>
                    </td>
                    <td>{c.providers.length ? <MiniProviders list={c.providers}/> : <span style={{ color: "var(--ink-40)" }}>—</span>}</td>
                    <td style={{ textAlign: "right", color: c.pending > 10 ? "var(--warn)" : "var(--ink-70)", fontVariantNumeric: "tabular-nums", fontWeight: c.pending > 10 ? 600 : 400 }}>{c.pending}</td>
                    <td style={{ fontSize: 12, color: "var(--ink-55)" }}>{c.last}</td>
                    <td>{c.status === "cancelled" ? <span style={{ color: "var(--ink-40)" }}>—</span> : <HealthBar score={c.health}/>}</td>
                    <td style={{ textAlign: "right" }}>
                      <button className="cm-btn is-ghost" style={{ height: 26, padding: "0 8px", fontSize: 12 }}>Open →</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding: "10px 16px", borderTop: "1px solid var(--hairline)", display: "flex", alignItems: "center", fontSize: 12, color: "var(--ink-55)" }}>
              <div>Showing 1–9 of 2,147</div>
              <div style={{ flex: 1 }}></div>
              <button className="cm-btn is-ghost" style={{ height: 26, fontSize: 12, padding: "0 8px" }}>‹ Prev</button>
              <button className="cm-btn is-ghost" style={{ height: 26, fontSize: 12, padding: "0 8px" }}>Next ›</button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 10, fontSize: 12, color: "var(--ink-55)" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
            <span><b style={{ color: "var(--ink)", fontWeight: 600 }}>Admin privacy mode is on.</b> Event titles, attendees, and bodies are never displayed in this console — only metadata and sync health.</span>
          </div>
        </div>
      </main>
    </div>
  );
}

function AdminStat({ label, value, trend, tone }) {
  const toneColor = { good: "var(--good)", warn: "var(--warn)", danger: "var(--danger)" }[tone] || "var(--ink-55)";
  return (
    <div className="cm-card" style={{ padding: "14px 16px" }}>
      <div style={{ fontSize: 11, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>{label}</div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 4 }}>{value}</div>
      {trend && <div style={{ fontSize: 11, color: toneColor, marginTop: 2 }}>{trend}</div>}
    </div>
  );
}

function FilterChip({ label, count, active }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      height: 26, padding: "0 10px", borderRadius: 999,
      fontSize: 11.5, fontWeight: 500,
      background: active ? "var(--ink)" : "var(--surface-2)",
      color: active ? "#0A0C10" : "var(--ink-70)",
      border: "1px solid " + (active ? "var(--ink)" : "var(--hairline)"),
    }}>
      <span>{label}</span>
      {count != null && <span style={{ fontSize: 10.5, color: active ? "rgba(10,12,16,0.5)" : "var(--ink-40)" }}>{count.toLocaleString()}</span>}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Customer detail
// ────────────────────────────────────────────────────────────────────
function AdminDetail() {
  return (
    <div className="cm cm-screen" data-screen-label="08 Admin · Customer detail">
      <AdminSidebar active="Customers"/>
      <main className="cm-main">
        <div className="cm-topbar">
          <div className="cm-crumb">
            Platform <span style={{ margin: "0 8px", color: "var(--ink-25)" }}>/</span>
            <span style={{ color: "var(--accent)" }}>Customers</span>
            <span style={{ margin: "0 8px", color: "var(--ink-25)" }}>/</span>
            <b>Maya Chen · Ember Health</b>
          </div>
          <div className="cm-topbar-spacer"></div>
          <button className="cm-btn">Invite user</button>
          <button className="cm-btn is-ghost" style={{ color: "var(--danger)" }}>Disable customer</button>
          <div className="cm-avatar" style={{ background: "linear-gradient(135deg, oklch(0.55 0.10 200), oklch(0.40 0.10 240))" }}>OP</div>
        </div>

        <div className="cm-content">
          {/* Profile header */}
          <div className="cm-card" style={{ padding: 22, display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 64, height: 64, borderRadius: 999,
              background: "linear-gradient(135deg, oklch(0.62 0.14 310), oklch(0.40 0.13 280))",
              color: "#fff", fontSize: 22, fontWeight: 600,
              display: "flex", alignItems: "center", justifyContent: "center" }}>MC</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h1 className="cm-h1" style={{ fontSize: 22 }}>Maya Chen</h1>
                <span className="cm-pill" style={{ background: "var(--accent-tint)", color: "var(--accent-ink)", borderColor: "var(--accent-border)" }}>Founder · trial</span>
                <span className="cm-pill" style={{ background: "var(--warn-soft)", color: "var(--warn)", borderColor: "transparent" }}><span className="dot"></span>9 days left</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-55)", marginTop: 4, display: "flex", gap: 16 }}>
                <span>Ember Health</span>
                <span>maya@ember.health</span>
                <span>Joined Apr 17, 2026</span>
                <span>San Francisco, CA</span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Customer ID</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--ink-70)", marginTop: 4 }}>cust_8f3a92e1b</div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", alignItems: "center", gap: 4, borderBottom: "1px solid var(--hairline)" }}>
            {[["Overview", true], ["Users (1)"], ["Subscription"], ["Calendars (3)"], ["Sync logs"], ["Errors (4)"], ["Privacy"], ["Audit log"]].map(([t, active]) => (
              <div key={t} style={{
                padding: "10px 14px", fontSize: 13, fontWeight: active ? 600 : 500,
                color: active ? "var(--ink)" : "var(--ink-55)",
                borderBottom: active ? "2px solid var(--accent)" : "2px solid transparent",
                marginBottom: -1, cursor: "default",
              }}>{t}</div>
            ))}
          </div>

          {/* Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
            {/* LEFT */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {/* Sync health timeline */}
              <div className="cm-card" style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Sync health · 30 days</div>
                  <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", color: "var(--warn)" }}>52</div>
                      <div style={{ fontSize: 12, color: "var(--ink-55)" }}>/ 100</div>
                    </div>
                    <span className="cm-pill" style={{ background: "var(--danger-soft)", color: "var(--danger)", borderColor: "transparent" }}><span className="dot"></span>−18 vs last week</span>
                  </div>
                </div>
                <SyncSpark/>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--hairline)" }}>
                  <DetailMetric label="Sync events / day" value="847" trend="−12%" tone="warn"/>
                  <DetailMetric label="Mirror coverage" value="71%" trend="−9%" tone="warn"/>
                  <DetailMetric label="Conflict rate" value="3.2%" trend="+1.1%" tone="warn"/>
                  <DetailMetric label="Privacy violations" value="0" trend="OK" tone="good"/>
                </div>
              </div>

              {/* Connectors */}
              <div className="cm-card">
                <div className="cm-card-h">
                  <span className="title">Connected calendars</span>
                  <div className="meta">3 of 5 connections used (Founder plan limit)</div>
                </div>
                <ConnectorRow which="google" name="Google · Personal" account="ma••@ember.health" status="ok" lastSync="2 min ago" events="423 events · 30d"/>
                <ConnectorRow which="yahoo" name="Yahoo Calendar" account="ma••@yahoo.com" status="ok" lastSync="6 min ago" events="38 events · 30d"/>
                <ConnectorRow which="icloud" name="iCloud" account="ma••@me.com" status="error" lastSync="3 hr ago" events="—" error="CalDAV 401 · token expired"/>
              </div>

              {/* Recent errors */}
              <div className="cm-card">
                <div className="cm-card-h">
                  <span className="title">Recent connector errors</span>
                  <div className="meta">4 in last 24h</div>
                </div>
                {[
                  ["10:42", "icloud", "CalDAV 401 · refresh token expired", "Auto-retry queued · customer prompt sent at 10:43"],
                  ["08:18", "icloud", "CalDAV 401 · refresh token expired", "Failed after 3 retries"],
                  ["May 12 22:04", "google", "Rate-limited · 429 quotaExceeded", "Backed off 60s · recovered"],
                  ["May 12 16:30", "yahoo", "Timeout · 30000ms exceeded", "Recovered on retry"],
                ].map((r, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "100px 100px 1.4fr 1fr", gap: 12, padding: "10px 16px", borderTop: "1px solid var(--hairline)", alignItems: "center", fontSize: 12 }}>
                    <div style={{ color: "var(--ink-55)", fontVariantNumeric: "tabular-nums" }}>{r[0]}</div>
                    <div><span className="cm-pill" style={{ height: 18, fontSize: 10.5 }}><span className="dot" style={{ background: `var(--${r[1]})` }}></span>{ {google:"Google", outlook:"Outlook", yahoo:"Yahoo", icloud:"iCloud"}[r[1]] }</span></div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-70)" }}>{r[2]}</div>
                    <div style={{ color: "var(--ink-55)" }}>{r[3]}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {/* Subscription */}
              <div className="cm-card" style={{ padding: 18 }}>
                <div style={{ fontSize: 11.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Subscription</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600 }}>Founder · trial</div>
                </div>
                <div style={{ fontSize: 12, color: "var(--ink-55)", marginTop: 4 }}>Trial → paid on May 22, 2026 · $9/mo · card 4242</div>
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button className="cm-btn" style={{ flex: 1, justifyContent: "center" }}>Open in Stripe</button>
                  <button className="cm-btn">Comp</button>
                </div>
              </div>

              {/* Users / seats */}
              <div className="cm-card">
                <div className="cm-card-h">
                  <span className="title">Users</span>
                  <div className="meta">1 user</div>
                </div>
                <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, borderTop: "1px solid var(--hairline)" }}>
                  <div style={{ width: 30, height: 30, borderRadius: 999, background: "linear-gradient(135deg, oklch(0.62 0.14 310), oklch(0.40 0.13 280))", color: "#fff", fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>MC</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>Maya Chen</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>maya@ember.health · Owner</div>
                  </div>
                  <span className="cm-pill" style={{ background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent" }}><span className="dot"></span>2FA</span>
                </div>
              </div>

              {/* Privacy posture */}
              <div className="cm-card" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "var(--good)" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>
                  </span>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Privacy posture</div>
                  <span style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--good)" }}>Strong</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12, fontSize: 12, color: "var(--ink-70)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>Sync mode</span><b style={{ color: "var(--ink)", fontWeight: 500 }}>Mirror Busy only</b></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>Titles leaked across providers</span><b style={{ color: "var(--good)", fontWeight: 500 }}>0</b></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>Cross-tenant scopes</span><b style={{ color: "var(--ink)", fontWeight: 500 }}>None</b></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>Data retention</span><b style={{ color: "var(--ink)", fontWeight: 500 }}>30 days post-cancel</b></div>
                </div>
              </div>

              {/* Audit log */}
              <div className="cm-card">
                <div className="cm-card-h">
                  <span className="title">Recent audit events</span>
                  <div className="meta">Last 5</div>
                </div>
                {[
                  ["10:42 · today", "connector.auth_failed", "iCloud refresh token expired"],
                  ["10:14 · today", "ai_block.applied", "6 blocks accepted via web"],
                  ["09:02 · today", "mirror.created", "11 mirrors · gmail → outlook"],
                  ["May 12", "settings.updated", "Sync mode → Mirror Busy"],
                  ["Apr 17", "account.created", "Trial started · Founder"],
                ].map((r, i) => (
                  <div key={i} style={{ padding: "9px 16px", borderTop: "1px solid var(--hairline)", display: "flex", gap: 10, alignItems: "center", fontSize: 12 }}>
                    <div style={{ color: "var(--ink-55)", width: 110 }}>{r[0]}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)" }}>{r[1]}</div>
                    <div style={{ color: "var(--ink-70)", flex: 1, textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r[2]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SyncSpark() {
  const data = [88, 90, 85, 84, 82, 78, 75, 80, 84, 81, 76, 72, 70, 68, 64, 65, 60, 58, 55, 56, 54, 52, 50, 53, 56, 52, 48, 50, 55, 52];
  const w = 700, h = 80;
  const max = 100, min = 0;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - ((v - min) / (max - min)) * (h - 8) - 4,
  ]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const dFill = d + ` L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id="warnGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.80 0.14 75)" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="oklch(0.80 0.14 75)" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <line x1="0" y1={h * 0.15} x2={w} y2={h * 0.15} stroke="var(--hairline)" strokeDasharray="2 4"/>
      <line x1="0" y1={h * 0.55} x2={w} y2={h * 0.55} stroke="var(--hairline)" strokeDasharray="2 4"/>
      <path d={dFill} fill="url(#warnGrad)"/>
      <path d={d} fill="none" stroke="oklch(0.80 0.14 75)" strokeWidth="1.6"/>
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="3" fill="oklch(0.80 0.14 75)"/>
    </svg>
  );
}

function DetailMetric({ label, value, trend, tone }) {
  const toneColor = { good: "var(--good)", warn: "var(--warn)", danger: "var(--danger)" }[tone] || "var(--ink-55)";
  return (
    <div>
      <div style={{ fontSize: 11, color: "var(--ink-40)", letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600 }}>{label}</div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: toneColor, marginTop: 2 }}>{trend}</div>
    </div>
  );
}

function ConnectorRow({ which, name, account, status, lastSync, events, error }) {
  const statusColor = { ok: "var(--good)", warn: "var(--warn)", error: "var(--danger)" }[status];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "30px 1fr auto", gap: 12, padding: "12px 16px", borderTop: "1px solid var(--hairline)", alignItems: "center" }}>
      <ProviderLogo which={which} size={18}/>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{name}</div>
          <span className="cm-pill" style={{ height: 18, fontSize: 10.5, background: status === "ok" ? "var(--good-soft)" : "var(--danger-soft)", color: statusColor, borderColor: "transparent" }}>
            <span className="dot"></span>{status === "ok" ? "OK" : "Error"}
          </span>
        </div>
        <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>{account} · {events}</div>
        {error && <div style={{ fontSize: 11, color: "var(--danger)", marginTop: 3, fontFamily: "var(--font-mono)" }}>{error}</div>}
      </div>
      <div style={{ textAlign: "right", fontSize: 11.5, color: "var(--ink-55)" }}>{lastSync}</div>
    </div>
  );
}

window.Admin = Admin;
window.AdminDetail = AdminDetail;
