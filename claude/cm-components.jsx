// CalendarMesh AI — shared atoms
// Icons, sidebar, top bar, event chips, provider chips, pills.

// ─── Hairline SVG icons (1.5px stroke, currentColor) ────────────────
const Icon = ({ d, size = 16, fill = "none", stroke = "currentColor", strokeWidth = 1.5, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke}
       strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {d}
  </svg>
);

const Icons = {
  dashboard: <Icon d={<><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>}/>,
  inbox: <Icon d={<><path d="M3 13l3-8h12l3 8"/><path d="M3 13v6a1 1 0 001 1h16a1 1 0 001-1v-6"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/></>}/>,
  timeline: <Icon d={<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18"/><path d="M8 2v4M16 2v4"/></>}/>,
  coach: <Icon d={<><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></>}/>,
  sources: <Icon d={<><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6h7M6 8.5v7M18 8.5v7M8.5 18h7"/></>}/>,
  settings: <Icon d={<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></>}/>,
  search: <Icon d={<><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>}/>,
  bell: <Icon d={<><path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 004 0"/></>}/>,
  check: <Icon d={<><path d="M5 12l4 4 10-10"/></>}/>,
  alert: <Icon d={<><path d="M12 3l10 17H2L12 3z"/><path d="M12 10v4M12 17v.5"/></>}/>,
  sparkle: <Icon d={<><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></>}/>,
  arrow: <Icon d={<path d="M5 12h14M13 6l6 6-6 6"/>}/>,
  plus: <Icon d={<><path d="M12 5v14M5 12h14"/></>}/>,
  link: <Icon d={<><path d="M10 13a4 4 0 005.7 0l3.3-3.3a4 4 0 10-5.7-5.7L11.5 5.5"/><path d="M14 11a4 4 0 00-5.7 0L5 14.3a4 4 0 105.7 5.7L12.5 18.5"/></>}/>,
  shield: <Icon d={<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></>}/>,
  moon: <Icon d={<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>}/>,
  dumbbell: <Icon d={<><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></>}/>,
  book: <Icon d={<><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M4 5v16"/></>}/>,
  heart: <Icon d={<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>}/>,
  brain: <Icon d={<><path d="M9 5a3 3 0 013 3v8a3 3 0 11-3-3"/><path d="M15 5a3 3 0 00-3 3"/><path d="M15 5a3 3 0 013 3v8a3 3 0 11-3-3"/></>}/>,
  coffee: <Icon d={<><path d="M4 8h13v6a4 4 0 01-4 4H8a4 4 0 01-4-4V8z"/><path d="M17 10h2a2 2 0 010 4h-2"/><path d="M7 2v3M11 2v3"/></>}/>,
  x: <Icon d={<><path d="M6 6l12 12M18 6L6 18"/></>}/>,
  grip: <Icon d={<><circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/></>}/>,
  chevR: <Icon d={<path d="M9 6l6 6-6 6"/>}/>,
  flow: <Icon d={<><path d="M4 6h10a4 4 0 014 4v0a4 4 0 01-4 4H8a4 4 0 00-4 4v0"/><circle cx="4" cy="6" r="1.5"/><circle cx="20" cy="18" r="1.5"/></>}/>,
  // Provider glyphs — abstract marks, NOT brand logos
  pGmail: <svg width="14" height="14" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2.5" fill="#fff" stroke="rgba(0,0,0,0.18)"/><path d="M3 7l9 6 9-6" fill="none" stroke="var(--gmail)" strokeWidth="1.6" strokeLinecap="round"/></svg>,
  pOutlook: <svg width="14" height="14" viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="2" fill="var(--outlook)"/><ellipse cx="9.5" cy="12" rx="2.6" ry="3.2" fill="#fff"/><rect x="16" y="8" width="6" height="8" rx="1" fill="rgba(0,0,0,0.12)"/></svg>,
  pYahoo: <svg width="14" height="14" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" fill="var(--yahoo)"/><text x="12" y="16" textAnchor="middle" fontFamily="-apple-system" fontWeight="700" fontSize="11" fill="#fff">Y</text></svg>,
  pIcloud: <svg width="14" height="14" viewBox="0 0 24 24"><path d="M7 16h11a3 3 0 100-6 5 5 0 00-9.5-1A4 4 0 007 16z" fill="#fff" stroke="rgba(0,0,0,0.45)" strokeWidth="1.3"/></svg>,
};

// ─── Sidebar ──────────────────────────────────────────────────────────
function Sidebar({ active = "Dashboard", unsynced = 12 }) {
  const items = [
    { name: "Dashboard", ic: Icons.dashboard },
    { name: "Sync Inbox", ic: Icons.inbox, badge: unsynced },
    { name: "Unified Timeline", ic: Icons.timeline },
    { name: "AI Time Coach", ic: Icons.coach },
  ];
  const sub = [
    { name: "Sources", ic: Icons.sources },
    { name: "Rules", ic: Icons.flow },
    { name: "Privacy", ic: Icons.shield },
    { name: "Settings", ic: Icons.settings },
  ];
  return (
    <aside className="cm-side">
      <div className="cm-side-brand">
        <div className="cm-mark"></div>
        <div className="cm-side-name">CalendarMesh<em> AI</em></div>
      </div>
      <nav className="cm-nav">
        <div className="cm-nav-group">Workspace</div>
        {items.map(i => (
          <div key={i.name} className={"cm-nav-item" + (i.name === active ? " is-active" : "")}>
            <span className="ic">{i.ic}</span>
            <span>{i.name}</span>
            {i.badge ? <span className="badge">{i.badge}</span> : null}
          </div>
        ))}
        <div className="cm-nav-group">Account</div>
        {sub.map(i => (
          <div key={i.name} className={"cm-nav-item" + (i.name === active ? " is-active" : "")}>
            <span className="ic">{i.ic}</span>
            <span>{i.name}</span>
          </div>
        ))}
      </nav>
      <div style={{ marginTop: "auto", padding: "12px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Privacy-safe mirrors</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-55)", lineHeight: 1.45 }}>
          Mirrored blocks show <i>Busy</i> only — titles, attendees, and links never leave their source.
        </div>
      </div>
    </aside>
  );
}

// ─── Topbar ───────────────────────────────────────────────────────────
function Topbar({ crumb = ["Workspace", "Dashboard"], date = "Mon, May 13 — May 19" }) {
  return (
    <div className="cm-topbar">
      <div className="cm-crumb">
        {crumb.map((c, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={{ margin: "0 8px", color: "var(--ink-25)" }}>/</span>}
            {i === crumb.length - 1 ? <b>{c}</b> : c}
          </React.Fragment>
        ))}
      </div>
      <div className="cm-topbar-spacer"></div>
      <div className="cm-search">
        <span style={{ color: "var(--ink-40)" }}>{Icons.search}</span>
        <span>Search events, people, blocks…</span>
        <kbd>⌘K</kbd>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button className="cm-btn is-ghost" style={{ padding: 0, width: 32 }}>{Icons.bell}</button>
        <div style={{ fontSize: 12.5, color: "var(--ink-55)" }}>{date}</div>
        <div className="cm-avatar">AK</div>
      </div>
    </div>
  );
}

// ─── Provider chip ───────────────────────────────────────────────────
function Prov({ which, label }) {
  const map = { gmail: ["Gmail", Icons.pGmail], outlook: ["Outlook", Icons.pOutlook], yahoo: ["Yahoo", Icons.pYahoo], icloud: ["iCloud", Icons.pIcloud] };
  const [name, glyph] = map[which] || [which, null];
  return (
    <span className={"cm-prov " + which}>
      <span className="sw"></span>
      <span>{label ?? name}</span>
    </span>
  );
}

// ─── Event chip on timeline ──────────────────────────────────────────
// kind: "real" | "mirror" | "ai"
function EventChip({ kind = "real", provider = "gmail", title, time, top, height, left = 0, width = "100%", attendees, dim = false }) {
  const providerColor = {
    gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)",
  }[provider] || "var(--ink-40)";

  const realTint = {
    gmail: "var(--gmail-soft)", outlook: "var(--outlook-soft)",
    yahoo: "var(--yahoo-soft)", icloud: "var(--icloud-soft)"
  }[provider] || "var(--surface-2)";

  const base = {
    position: "absolute",
    top, height, left, width,
    borderRadius: 8,
    padding: "6px 8px 6px 10px",
    fontSize: 11.5,
    overflow: "hidden",
    display: "flex", flexDirection: "column", gap: 2,
    opacity: dim ? 0.55 : 1,
  };

  if (kind === "real") {
    return (
      <div style={{
        ...base,
        background: realTint,
        boxShadow: `inset 3px 0 0 0 ${providerColor}, 0 1px 0 rgba(0,0,0,0.04)`,
        border: "1px solid var(--hairline)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 600, color: "var(--ink)" }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: providerColor }}></span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
        </div>
        <div style={{ color: "var(--ink-55)", fontSize: 10.5 }}>{time}{attendees ? ` · ${attendees}` : ""}</div>
      </div>
    );
  }

  if (kind === "mirror") {
    return (
      <div className="cm-hatch" style={{
        ...base,
        background: "rgba(245,247,251,0.04)",
        border: "1px dashed var(--hairline-strong)",
        color: "var(--ink-55)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 2l6 6M2 8l6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
          <span>Busy</span>
        </div>
        <div style={{ fontSize: 10.5, color: "var(--ink-40)" }}>mirror · {time}</div>
      </div>
    );
  }

  // AI block
  return (
    <div style={{
      ...base,
      background: "linear-gradient(180deg, var(--accent-tint), var(--accent-soft))",
      border: "1px dashed var(--accent-border)",
      color: "var(--accent-ink)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
        <span style={{ color: "var(--accent)" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/></svg>
        </span>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.7 }}>AI block · {time}</div>
    </div>
  );
}

// Make available globally for other JSX files
Object.assign(window, { Icon, Icons, Sidebar, Topbar, Prov, EventChip });
