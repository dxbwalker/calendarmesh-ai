// CalendarMesh AI — Subscription / billing page

function PlanCard({ name, price, period, blurb, features, current, recommended, accent }) {
  return (
    <div style={{
      background: recommended ? "var(--surface-2)" : "var(--surface)",
      border: "1px solid " + (recommended ? "var(--accent-border)" : "var(--hairline)"),
      borderRadius: 16,
      padding: 22,
      display: "flex", flexDirection: "column", gap: 14,
      position: "relative",
      boxShadow: recommended ? "0 0 0 4px var(--accent-tint)" : "var(--shadow-sm)",
    }}>
      {recommended && (
        <div style={{ position: "absolute", top: -10, left: 16, padding: "3px 10px", borderRadius: 999,
          background: "var(--accent)", color: "#0A0C10", fontSize: 11, fontWeight: 600 }}>
          Most popular
        </div>
      )}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>{name}</div>
          {current && <span className="cm-pill" style={{ background: "var(--accent-tint)", color: "var(--accent-ink)", borderColor: "var(--accent-border)", height: 18, fontSize: 10.5 }}>Current</span>}
        </div>
        <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 4 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 34, fontWeight: 600, letterSpacing: "-0.025em" }}>{price}</div>
          {period && <div style={{ fontSize: 13, color: "var(--ink-55)" }}>/ {period}</div>}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--ink-55)", marginTop: 4, lineHeight: 1.45 }}>{blurb}</div>
      </div>

      <div style={{ height: 1, background: "var(--hairline)" }}></div>

      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {features.map((f, i) => (
          <li key={i} style={{ display: "flex", gap: 8, fontSize: 12.5, color: "var(--ink-70)" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={accent || "var(--accent)"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}><path d="M5 12l4 4 10-10"/></svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div style={{ flex: 1 }}></div>

      <button className={"cm-btn " + (recommended ? "is-accent" : current ? "is-ghost" : "")}
        style={{ width: "100%", justifyContent: "center", height: 38 }}
        disabled={current}>
        {current ? "Your current plan" : recommended ? "Upgrade to Founder" : "Choose plan"}
      </button>
    </div>
  );
}

function Billing() {
  return (
    <div className="cm cm-screen" data-screen-label="06 Subscription">
      <Sidebar active="Settings"/>
      <main className="cm-main">
        <Topbar crumb={["Account", "Subscription"]} date="Member since Aug 2025"/>
        <div className="cm-content">
          {/* Page header */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
            <div style={{ flex: 1 }}>
              <h1 className="cm-h1">Subscription</h1>
              <p className="cm-sub">Manage your CalendarMesh plan and billing. Powered by Stripe.</p>
            </div>
            <button className="cm-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M14 3h7v7M21 3l-9 9M10 3H4a1 1 0 00-1 1v16a1 1 0 001 1h16a1 1 0 001-1v-6"/></svg>
              <span>Manage billing in Stripe</span>
            </button>
          </div>

          {/* Current plan summary */}
          <div className="cm-card" style={{ padding: 22, display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 28 }}>
            <div>
              <div style={{ fontSize: 11.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Current plan</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em" }}>Founder</div>
                <div style={{ fontSize: 13, color: "var(--ink-55)" }}>$9/mo · billed annually</div>
              </div>
              <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                <span className="cm-pill" style={{ background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent" }}><span className="dot"></span>Active</span>
                <span style={{ fontSize: 12, color: "var(--ink-55)" }}>Auto-renews May 13, 2027</span>
              </div>
            </div>
            <UsageMeter label="Calendar connections" value={4} max={5}/>
            <UsageMeter label="Sync frequency" raw value="Every 5 min" sub="Real-time on push providers"/>
            <UsageMeter label="AI recommendations" value={47} max={"∞"} sub="this billing period"/>
          </div>

          {/* Plans */}
          <div>
            <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em", margin: 0 }}>Plans</h2>
              <div style={{ marginLeft: "auto", display: "flex", gap: 2, padding: 2, background: "var(--surface-2)", border: "1px solid var(--hairline)", borderRadius: 8 }}>
                <button className="cm-btn is-ghost" style={{ height: 26, fontSize: 12 }}>Monthly</button>
                <button className="cm-btn" style={{ height: 26, fontSize: 12 }}>Annual<span style={{ marginLeft: 4, fontSize: 10, color: "var(--good)" }}>save 20%</span></button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              <PlanCard
                name="Free"
                price="$0"
                blurb="Start here. Sync two calendars and try the AI Coach."
                features={[
                  "2 calendar connections",
                  "Manual sync (button-press)",
                  "5 AI recommendations / week",
                  "Mirror Busy mode",
                  "1 weekly digest email",
                ]}/>
              <PlanCard
                name="Founder"
                price="$9"
                period="month"
                blurb="The full kit, built for one human juggling many calendars."
                current recommended
                features={[
                  "5 calendar connections",
                  "Real-time sync (5-min worst case)",
                  "Unlimited AI Time Coach blocks",
                  "Smart per-rule sync · privacy rules",
                  "iOS companion app",
                  "Priority email support",
                ]}/>
              <PlanCard
                name="Team"
                price="$7"
                period="seat / month"
                blurb="Multi-user workspaces with admin controls and audit logs."
                accent="oklch(0.78 0.13 200)"
                features={[
                  "Everything in Founder, per seat",
                  "Workspace admin controls",
                  "SAML SSO · SCIM provisioning",
                  "Audit log + privacy policies",
                  "Priority sync queue",
                  "Dedicated success manager",
                ]}/>
            </div>
          </div>

          {/* Two-col: payment + invoices */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 18 }}>
            <div className="cm-card">
              <div className="cm-card-h">
                <span className="title">Payment method</span>
                <div className="meta">Powered by Stripe</div>
              </div>
              <div style={{ padding: "0 16px 16px" }}>
                <div style={{
                  padding: "14px 16px",
                  background: "linear-gradient(135deg, oklch(0.22 0.05 270), oklch(0.16 0.04 275))",
                  borderRadius: 12, border: "1px solid var(--hairline)",
                  display: "flex", alignItems: "center", gap: 14,
                }}>
                  <div style={{ width: 38, height: 26, borderRadius: 4, background: "linear-gradient(135deg, #1A1F71, #0E1C5C)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 10, letterSpacing: "0.02em" }}>VISA</div>
                  <div style={{ flex: 1, fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--ink)" }}>
                    •••• •••• •••• 4242
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-55)" }}>Exp 09/28</div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button className="cm-btn" style={{ flex: 1, justifyContent: "center" }}>Update card</button>
                  <button className="cm-btn is-ghost">Add backup</button>
                </div>
              </div>

              <div style={{ height: 1, background: "var(--hairline)" }}></div>

              <div style={{ padding: "14px 16px" }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Billing details</div>
                <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", rowGap: 6, columnGap: 12, fontSize: 12 }}>
                  <div style={{ color: "var(--ink-55)" }}>Customer</div>
                  <div>Anya Kapoor</div>
                  <div style={{ color: "var(--ink-55)" }}>Billing email</div>
                  <div>billing@calendarmesh.ai</div>
                  <div style={{ color: "var(--ink-55)" }}>Tax ID</div>
                  <div style={{ color: "var(--ink-40)" }}>Not set · <span style={{ color: "var(--accent)", cursor: "pointer" }}>add</span></div>
                  <div style={{ color: "var(--ink-55)" }}>Country</div>
                  <div>United States</div>
                </div>
              </div>
            </div>

            <div className="cm-card">
              <div className="cm-card-h">
                <span className="title">Invoices</span>
                <div className="meta">9 invoices · all paid</div>
              </div>
              <table className="cm-table" style={{ borderRadius: 0 }}>
                <thead>
                  <tr><th>Date</th><th>Invoice</th><th>Amount</th><th>Status</th><th style={{ textAlign: "right" }}>PDF</th></tr>
                </thead>
                <tbody>
                  {[
                    ["May 13, 2026", "INV-2026-0512", "$108.00", "paid"],
                    ["May 13, 2025", "INV-2025-0511", "$108.00", "paid"],
                    ["Apr 13, 2025", "INV-2025-0410", "$9.00", "paid"],
                    ["Mar 13, 2025", "INV-2025-0309", "$9.00", "paid"],
                    ["Feb 13, 2025", "INV-2025-0208", "$9.00", "paid"],
                  ].map((r, i) => (
                    <tr key={i}>
                      <td>{r[0]}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--ink-55)" }}>{r[1]}</td>
                      <td style={{ color: "var(--ink)" }}>{r[2]}</td>
                      <td><span className="cm-pill" style={{ background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent", height: 18, fontSize: 10.5 }}><span className="dot"></span>Paid</span></td>
                      <td style={{ textAlign: "right" }}><span style={{ color: "var(--accent)", fontSize: 12, cursor: "pointer" }}>Download</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Danger zone */}
          <div className="cm-card" style={{ padding: 18, display: "flex", alignItems: "center", gap: 16, borderColor: "var(--danger-soft)" }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--danger-soft)", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 9v4M12 17v.5M3.86 18l8-14a1.5 1.5 0 012.6 0l8 14a1.5 1.5 0 01-1.3 2.2H5.16A1.5 1.5 0 013.86 18z"/></svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>Cancel subscription</div>
              <div style={{ fontSize: 12, color: "var(--ink-55)" }}>You'll keep Founder features until May 13, 2027. Your data stays for 30 days after cancellation.</div>
            </div>
            <button className="cm-btn is-ghost" style={{ color: "var(--danger)" }}>Cancel plan</button>
          </div>
        </div>
      </main>
    </div>
  );
}

function UsageMeter({ label, value, max, sub, raw }) {
  const pct = !raw && typeof max === "number" ? Math.min(100, (value / max) * 100) : 100;
  return (
    <div>
      <div style={{ fontSize: 11.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 6 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>{raw ? value : value}</div>
        {!raw && max && <div style={{ fontSize: 12, color: "var(--ink-55)" }}>/ {max}</div>}
      </div>
      {!raw && typeof max === "number" && (
        <div style={{ marginTop: 8, height: 3, background: "var(--ink-10)", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: pct + "%", height: "100%", background: "var(--accent)", borderRadius: 999 }}></div>
        </div>
      )}
      {sub && <div style={{ fontSize: 11, color: "var(--ink-40)", marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

window.Billing = Billing;
