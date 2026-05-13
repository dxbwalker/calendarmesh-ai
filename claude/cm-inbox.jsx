// Sync Inbox screen — list of events that need mirror busy blocks

function FilterPill({ label, count, active, onClick }) {
  return (
    <div onClick={onClick} className="cm-pill" style={{
      height: 28, padding: "0 10px", fontSize: 12,
      cursor: "pointer",
      background: active ? "var(--ink)" : "var(--surface)",
      color: active ? "#0A0C10" : "var(--ink-70)",
      borderColor: active ? "var(--ink)" : "var(--hairline)",
    }}>
      <span>{label}</span>
      {count != null && (
        <span style={{
          fontSize: 11, padding: "0 5px", borderRadius: 999,
          background: active ? "rgba(255,255,255,0.15)" : "var(--surface-2)",
          color: active ? "#fff" : "var(--ink-55)"
        }}>{count}</span>
      )}
    </div>
  );
}

function SyncRow({ item, selected, onToggle, onMirror, onDismiss }) {
  const provLabel = { gmail: "Gmail", outlook: "Outlook", yahoo: "Yahoo", icloud: "iCloud" };
  const provColor = { gmail: "var(--gmail)", outlook: "var(--outlook)", yahoo: "var(--yahoo)", icloud: "var(--icloud)" };
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "26px 90px 1fr 200px 220px",
      gap: 14,
      padding: "14px 18px",
      borderTop: "1px solid var(--hairline)",
      alignItems: "center",
      background: selected ? "var(--accent-tint)" : "transparent",
      cursor: "default",
    }}>
      <input type="checkbox" checked={selected} onChange={onToggle} style={{ accentColor: "var(--accent)" }}/>
      <div style={{ fontSize: 11.5, color: "var(--ink-55)", fontVariantNumeric: "tabular-nums" }}>
        <div style={{ fontWeight: 600, color: "var(--ink)" }}>{item.day}</div>
        <div>{item.time}</div>
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ width: 4, height: 14, borderRadius: 2, background: provColor[item.source] }}></span>
          <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.005em" }}>{item.title}</div>
          {item.tag && <span className="cm-pill" style={{ height: 18, padding: "0 6px", fontSize: 10.5,
            background: item.tagTone === "danger" ? "var(--danger-soft)" : "var(--warn-soft)",
            color: item.tagTone === "danger" ? "var(--danger)" : "var(--warn)",
            borderColor: "transparent" }}>{item.tag}</span>}
        </div>
        <div style={{ fontSize: 12, color: "var(--ink-55)", display: "flex", gap: 8, alignItems: "center" }}>
          <span>Exists in <b style={{ color: "var(--ink-70)", fontWeight: 600 }}>{provLabel[item.source]}</b></span>
          <span style={{ color: "var(--ink-25)" }}>→</span>
          <span>{item.targets.map(t => provLabel[t]).join(", ")} show <b style={{ color: "var(--danger)", fontWeight: 600 }}>free</b></span>
        </div>
      </div>
      {/* Mirror preview */}
      <div style={{ display: "flex", gap: 4 }}>
        {item.targets.map(t => (
          <div key={t} className="cm-hatch" style={{
            flex: 1, height: 36, borderRadius: 6,
            background: "rgba(245,247,251,0.04)", border: "1px dashed var(--hairline-strong)",
            display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 8px"
          }}>
            <div style={{ fontSize: 9.5, color: "var(--ink-40)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{provLabel[t]}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-70)" }}>Busy · mirror</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button className="cm-btn" style={{ height: 28, fontSize: 12 }} onClick={onDismiss}>Dismiss</button>
        <button className="cm-btn is-primary" style={{ height: 28, fontSize: 12 }} onClick={onMirror}>Create busy block</button>
      </div>
    </div>
  );
}

function SyncInbox() {
  const initial = [
    { id: 1, day: "Mon", time: "10:00–11:00", title: "Client call · Northwind Q2 review", source: "outlook",
      targets: ["gmail", "icloud"], tag: "1 attendee on Gmail", tagTone: "warn" },
    { id: 2, day: "Mon", time: "14:30–15:30", title: "Therapy", source: "icloud", targets: ["outlook"],
      tag: "private", tagTone: "warn" },
    { id: 3, day: "Tue", time: "09:00–09:30", title: "Stand-up · Atlas Platform", source: "gmail", targets: ["outlook"] },
    { id: 4, day: "Tue", time: "12:00–13:00", title: "Lunch w/ Maya — Tartine", source: "icloud", targets: ["gmail", "outlook"] },
    { id: 5, day: "Wed", time: "07:30–08:15", title: "Pilates", source: "yahoo", targets: ["gmail", "outlook", "icloud"] },
    { id: 6, day: "Wed", time: "11:00–12:00", title: "Investor sync · Felix", source: "outlook", targets: ["gmail"],
      tag: "conflict 11:30", tagTone: "danger" },
    { id: 7, day: "Thu", time: "08:00–08:45", title: "School drop-off", source: "icloud", targets: ["gmail", "outlook"] },
    { id: 8, day: "Thu", time: "16:00–17:00", title: "1:1 — Priya", source: "gmail", targets: ["outlook"] },
    { id: 9, day: "Fri", time: "09:00–10:30", title: "Board prep — agenda lock", source: "outlook", targets: ["gmail", "icloud"] },
    { id: 10, day: "Fri", time: "13:00–14:00", title: "Eye doctor", source: "icloud", targets: ["gmail", "outlook"], tag: "private", tagTone: "warn" },
    { id: 11, day: "Sat", time: "08:00–09:30", title: "Long run · Presidio loop", source: "yahoo", targets: ["icloud"] },
    { id: 12, day: "Sun", time: "18:00–20:00", title: "Family dinner · in-laws", source: "icloud", targets: ["gmail", "outlook"] },
  ];

  const [items, setItems] = React.useState(initial);
  const [selected, setSelected] = React.useState(new Set([1, 3, 5]));
  const [activeFilter, setActiveFilter] = React.useState("all");
  const [syncing, setSyncing] = React.useState(false);

  function toggle(id) {
    setSelected(s => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function dismiss(id) { setItems(it => it.filter(x => x.id !== id)); setSelected(s => { const n = new Set(s); n.delete(id); return n; }); }
  function mirror(id) { setItems(it => it.filter(x => x.id !== id)); setSelected(s => { const n = new Set(s); n.delete(id); return n; }); }
  function mirrorSelected() {
    setItems(it => it.filter(x => !selected.has(x.id)));
    setSelected(new Set());
  }
  function syncAll() {
    setSyncing(true);
    let remaining = items.length;
    const tick = () => {
      remaining--;
      setItems(it => it.slice(0, -1));
      if (remaining > 0) setTimeout(tick, 80);
      else setSyncing(false);
    };
    setTimeout(tick, 200);
  }

  const filters = {
    all: items,
    conflicts: items.filter(i => i.tagTone === "danger"),
    private: items.filter(i => i.tag === "private"),
    recurring: items.filter(i => /Stand-up|Pilates|Lunch|drop-off|run/i.test(i.title)),
  };
  const visible = filters[activeFilter] || items;

  return (
    <div className="cm cm-screen" data-screen-label="02 Sync Inbox">
      <Sidebar active="Sync Inbox" unsynced={12}/>
      <main className="cm-main">
        <Topbar crumb={["Workspace", "Sync Inbox"]} date="Week of May 13 — May 19, 2026"/>
        <div className="cm-content" style={{ overflow: "hidden" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
            <div style={{ flex: 1 }}>
              <h1 className="cm-h1">Sync Inbox</h1>
              <div className="cm-sub">
                <b style={{ color: "var(--ink)" }}>{items.length} event{items.length===1?"":"s"}</b> exist in one calendar but don't block availability in others.
                We'll mirror them as privacy-safe <i>Busy</i> blocks — titles never cross providers.
                {items.length === 0 && <span style={{ color: "var(--good)", marginLeft: 6 }}>· you're all caught up.</span>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="cm-btn">{Icons.shield}<span>Privacy rules</span></button>
              <button className="cm-btn is-accent" onClick={syncAll} disabled={!items.length || syncing}>
                {syncing ? (
                  <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: 999, animation: "cmspin .8s linear infinite" }}></span>
                ) : <span>{Icons.sparkle}</span>}
                <span>{syncing ? "Syncing…" : "Sync all safely"}</span>
              </button>
            </div>
          </div>

          {/* Inbox card */}
          <div className="cm-card" style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}>
            {/* Toolbar */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 18px", borderBottom: "1px solid var(--hairline)" }}>
              <FilterPill label="All" count={filters.all.length} active={activeFilter==="all"} onClick={() => setActiveFilter("all")}/>
              <FilterPill label="Has conflicts" count={filters.conflicts.length} active={activeFilter==="conflicts"} onClick={() => setActiveFilter("conflicts")}/>
              <FilterPill label="Private" count={filters.private.length} active={activeFilter==="private"} onClick={() => setActiveFilter("private")}/>
              <FilterPill label="Recurring" count={filters.recurring.length} active={activeFilter==="recurring"} onClick={() => setActiveFilter("recurring")}/>
              <div style={{ flex: 1 }}></div>
              <div style={{ fontSize: 12, color: "var(--ink-55)" }}>{selected.size} selected</div>
              <button className="cm-btn" style={{ height: 28, fontSize: 12 }} onClick={() => setSelected(new Set())} disabled={!selected.size}>Clear</button>
              <button className="cm-btn is-primary" style={{ height: 28, fontSize: 12 }} onClick={mirrorSelected} disabled={!selected.size}>
                {Icons.check}<span>Mirror selected ({selected.size})</span>
              </button>
            </div>
            {/* Column headers */}
            <div style={{
              display: "grid", gridTemplateColumns: "26px 90px 1fr 200px 220px",
              gap: 14, padding: "10px 18px",
              fontSize: 10.5, color: "var(--ink-40)", letterSpacing: "0.06em", textTransform: "uppercase",
              background: "var(--surface-2)", borderBottom: "1px solid var(--hairline)"
            }}>
              <div></div>
              <div>When</div>
              <div>Event & gap</div>
              <div>Mirror to</div>
              <div style={{ textAlign: "right" }}>Action</div>
            </div>
            {/* Rows */}
            <div style={{ overflow: "auto", flex: 1 }}>
              {visible.length === 0 ? (
                <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--ink-55)" }}>
                  <div style={{ fontSize: 28, marginBottom: 8, color: "var(--good)" }}>✓</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>Everything's mirrored.</div>
                  <div style={{ fontSize: 12.5, marginTop: 4 }}>We'll re-check every 5 min and surface new gaps here.</div>
                </div>
              ) : visible.map(it => (
                <SyncRow key={it.id} item={it}
                  selected={selected.has(it.id)}
                  onToggle={() => toggle(it.id)}
                  onMirror={() => mirror(it.id)}
                  onDismiss={() => dismiss(it.id)}/>
              ))}
            </div>
            {/* Footer */}
            <div style={{ padding: "12px 18px", borderTop: "1px solid var(--hairline)", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 12, color: "var(--ink-55)" }}>
                Estimated sync time: <b style={{ color: "var(--ink)" }}>{Math.max(2, items.length * 3)} seconds</b>. We'll re-check every 5 min.
              </div>
              <div style={{ flex: 1 }}></div>
              <div style={{ fontSize: 12, color: "var(--ink-55)" }}>Showing {visible.length} of {items.length}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

window.SyncInbox = SyncInbox;
