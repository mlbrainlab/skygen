/* ===== UI primitives ===== */

const T = (key, lang, vars) => {
  const s = (window.STRINGS[lang] && window.STRINGS[lang][key]) || window.STRINGS.en[key] || key;
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] != null ? vars[k] : "");
};

/* Icon set — built inline so PDF capture and theming stay consistent */
function Icon({ name, size = 16, ...rest }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", ...rest };
  switch (name) {
    case "plane":     return <svg {...p}><path d="M3 16l8-3 1-7 1.6-1.6a1.5 1.5 0 0 1 2.5 1L15 7l-2 9-2-3-5 3z"/></svg>;
    case "plane2":    return <svg {...p}><path d="M2 13l20-8-8 20-2-9z"/></svg>;
    case "moon":      return <svg {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>;
    case "sun":       return <svg {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>;
    case "globe":     return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>;
    case "settings":  return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2l-.4-2.4H10.8l-.4 2.4a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.4h2.4l.4-2.4a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5A7 7 0 0 0 19 12z"/></svg>;
    case "plus":      return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case "trash":     return <svg {...p}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>;
    case "chev":      return <svg {...p}><path d="M6 9l6 6 6-6"/></svg>;
    case "check":     return <svg {...p}><path d="M4 12l5 5L20 6"/></svg>;
    case "x":         return <svg {...p}><path d="M6 6l12 12M18 6L6 18"/></svg>;
    case "search":    return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>;
    case "swap":      return <svg {...p}><path d="M7 7h13l-3-3M17 17H4l3 3"/></svg>;
    case "calendar":  return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>;
    case "lounge":    return <svg {...p}><path d="M4 11h16v6H4zM6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M4 17v3M20 17v3"/></svg>;
    case "briefcase": return <svg {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>;
    case "crown":     return <svg {...p}><path d="M3 7l4 4 5-7 5 7 4-4-2 12H5L3 7z"/></svg>;
    case "star":      return <svg {...p}><path d="M12 2l3 7 7 .6-5.3 4.6 1.7 7-6.4-3.9L5.6 21l1.7-7L2 9.6 9 9z"/></svg>;
    case "print":     return <svg {...p}><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/></svg>;
    case "refresh":    return <svg {...p}><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/></svg>;
    case "sparkles":  return <svg {...p}><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.5 5.5l3 3M15.5 15.5l3 3M5.5 18.5l3-3M15.5 8.5l3-3"/></svg>;
    case "download":  return <svg {...p}><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>;
    case "eye":       return <svg {...p}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "info":      return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v5"/></svg>;
    case "filter":    return <svg {...p}><path d="M4 6h16M7 12h10M10 18h4"/></svg>;
    case "credit":    return <svg {...p}><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M2 10h20"/></svg>;
    case "arrow-r":   return <svg {...p}><path d="M5 12h14M13 5l7 7-7 7"/></svg>;
    case "arrow-l":   return <svg {...p}><path d="M19 12H5M11 5l-7 7 7 7"/></svg>;
    default: return null;
  }
}

/* ====== Field ====== */
function Field({ label, value, onChange, type = "text", error, valid, hint, placeholder = " ", ...rest }) {
  const hasValue = value !== "" && value != null;
  return (
    <div className={`field ${error ? "err" : ""} ${valid && !error ? "ok" : ""} ${hasValue ? "has-value" : ""}`}>
      <input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} {...rest} />
      <label>{label}</label>
      {valid && !error && <span className="field-check"><Icon name="check" size={12} /></span>}
      {error && <div className="field-err">{error}</div>}
      {!error && hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}

function SelectField({ label, value, onChange, options, error, valid }) {
  const hasValue = value !== "" && value != null;
  return (
    <div className={`field ${error ? "err" : ""} ${valid && !error ? "ok" : ""} ${hasValue ? "has-value" : ""}`}>
      <select value={value ?? ""} onChange={e => onChange(e.target.value)}>
        <option value="" disabled hidden></option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <label>{label}</label>
      {error && <div className="field-err">{error}</div>}
    </div>
  );
}

/* ====== Pill toggle group ====== */
function Pills({ value, onChange, options }) {
  return (
    <div className="pills" role="tablist">
      {options.map(o => (
        <button
          key={o.value}
          className={`pill ${value === o.value ? "on" : ""}`}
          onClick={() => onChange(o.value)}
          role="tab"
          aria-selected={value === o.value}
        >
          {o.icon && <Icon name={o.icon} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ====== Chip multi-select ====== */
function Chips({ value, onChange, options, mode = "multi" }) {
  return (
    <div className="chips">
      {options.map(o => {
        const on = mode === "single" ? value === o.value : (value || []).includes(o.value);
        const toggle = () => {
          if (mode === "single") onChange(o.value);
          else {
            const next = new Set(value || []);
            if (next.has(o.value)) next.delete(o.value); else next.add(o.value);
            onChange([...next]);
          }
        };
        return (
          <button key={o.value} className={`chip ${mode === "single" ? "accent" : ""} ${on ? "on" : ""}`} onClick={toggle}>
            {on && <Icon name="check" size={12} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ====== Searchable combobox (countries, airports) ====== */
function Combo({ label, value, onChange, items, render, search, placeholder, error }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 200);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const filtered = useMemo(() => {
    const s = (dq || "").trim().toLowerCase();
    if (!s) return items.slice(0, 80);
    return items.filter(it => search(it).toLowerCase().includes(s)).slice(0, 80);
  }, [dq, items, search]);

  const display = value ? render(value, true) : null;

  return (
    <div className="combo" ref={ref}>
      <div className={`field has-value ${error ? "err" : ""}`} onClick={() => setOpen(true)}>
        <input
          value={open ? q : (display?.text || "")}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder || " "}
          style={{ paddingTop: 22, paddingBottom: 6 }}
        />
        <label>{label}</label>
        {error && <div className="field-err">{error}</div>}
      </div>
      {open && (
        <div className="combo-list">
          {filtered.length === 0 && <div className="combo-item" style={{ color: "var(--muted)" }}>—</div>}
          {filtered.map(it => {
            const r = render(it, false);
            return (
              <div key={r.key} className="combo-item" onClick={() => { onChange(it); setOpen(false); setQ(""); }}>
                {r.left && <span>{r.left}</span>}
                <span>{r.title}</span>
                {r.sub && <span className="meta">{r.sub}</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ====== Airline logo "mark" — original generated, not the airline's real logo ====== */
function AirlineMark({ airline, size = 36 }) {
  return (
    <div
      className="airline-mark"
      style={{
        width: size, height: size,
        background: `linear-gradient(135deg, ${airline.color} 0%, color-mix(in oklch, ${airline.color} 60%, #000) 100%)`,
        fontSize: size < 30 ? 11 : 13
      }}
    >
      {airline.code}
    </div>
  );
}

/* ====== Country dial picker (compact dropdown of dial codes) ====== */
function DialPicker({ value, onChange }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      height: 52, padding: "0 10px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", color: "var(--ink)"
    }}>
      {window.COUNTRIES.map(c => (
        <option key={c.code} value={c.dial}>{c.flag} {c.dial}</option>
      ))}
    </select>
  );
}

/* ====== Seat row visual selector ====== */
function SeatRow({ value, onChange }) {
  const layout = ["A","B","C","gap","D","E","F"];
  const labelOf = (s) => s === "A" || s === "F" ? "window" : (s === "B" || s === "E" ? "middle" : "aisle");
  return (
    <div className="seat-row" role="radiogroup" aria-label="Seat preference">
      {layout.map((s, i) => {
        if (s === "gap") return <div key={i} className="seat gap"></div>;
        const pref = labelOf(s);
        const on = value === pref;
        return (
          <div key={i} className={`seat ${on ? "on" : ""}`} role="radio" aria-checked={on} onClick={() => onChange(pref)}>
            {s}
          </div>
        );
      })}
    </div>
  );
}

/* ====== Modal ====== */
function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: wide ? 1100 : 920 }} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <div style={{ flex: 1 }} />
          <button className="icon-btn ghost" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ====== Mini world map with arc ====== */
function RouteMap({ origin, dest }) {
  const W = 1000, H = 500;
  // Equirectangular projection with slight vertical squish for a cleaner look
  const project = (lat, lng) => {
    const x = (lng + 180) / 360 * W;
    const y = (90 - lat) / 180 * H;
    return [x, y];
  };
  const a = origin ? project(origin.lat, origin.lng) : null;
  const b = dest ? project(dest.lat, dest.lng) : null;
  let arcPath = "";
  if (a && b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const midX = (a[0] + b[0]) / 2;
    const midY = (a[1] + b[1]) / 2 - Math.min(140, Math.abs(dx) * 0.35 + 40);
    arcPath = `M ${a[0]} ${a[1]} Q ${midX} ${midY} ${b[0]} ${b[1]}`;
  }

  // Simplified land mass paths (very rough, hand-tuned for a 1000x500 viewBox).
  // Original abstract silhouettes — purely decorative.
  const continents = [
    // North America
    "M 80 110 L 130 90 L 180 95 L 220 130 L 260 130 L 290 150 L 280 200 L 250 240 L 220 260 L 180 290 L 150 280 L 130 240 L 110 220 L 95 180 Z",
    // Greenland
    "M 305 75 L 340 70 L 360 95 L 345 130 L 315 125 L 300 100 Z",
    // South America
    "M 240 290 L 270 280 L 290 310 L 305 360 L 295 410 L 270 450 L 245 460 L 230 420 L 235 360 L 240 320 Z",
    // Europe + UK
    "M 470 110 L 510 95 L 555 110 L 575 140 L 555 165 L 510 170 L 480 155 Z",
    "M 458 130 L 470 135 L 468 152 L 455 150 Z",
    // Africa
    "M 495 200 L 555 195 L 585 230 L 600 280 L 580 340 L 540 380 L 510 370 L 490 320 L 485 260 Z",
    // Middle East
    "M 595 175 L 625 175 L 640 210 L 620 235 L 595 225 L 585 200 Z",
    // Russia / Asia (north)
    "M 580 80 L 700 75 L 800 90 L 870 100 L 875 135 L 800 145 L 720 145 L 640 140 L 595 130 Z",
    // South + SE Asia
    "M 660 175 L 720 175 L 760 200 L 770 235 L 740 255 L 705 240 L 690 215 L 670 200 Z",
    // China + Japan
    "M 780 165 L 855 165 L 870 200 L 845 225 L 800 220 L 785 195 Z",
    "M 885 175 L 905 180 L 905 215 L 885 215 Z",
    // SE Asia island arc
    "M 770 270 L 830 265 L 855 285 L 830 305 L 790 305 L 775 290 Z",
    // Australia
    "M 820 360 L 890 355 L 920 380 L 905 415 L 855 425 L 820 410 L 810 385 Z",
    // NZ
    "M 935 425 L 955 425 L 960 445 L 940 450 Z",
  ];

  return (
    <div className="routemap">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" style={{ display: "block", width: "100%", height: "100%" }}>
        <defs>
          <pattern id="dots-bg" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="var(--muted-2)" opacity="0.35" />
          </pattern>
          <radialGradient id="origin-glow">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dots-bg)" />
        <g fill="var(--line)" stroke="var(--line-2)" strokeWidth="1">
          {continents.map((d, i) => <path key={i} d={d} />)}
        </g>
        {arcPath && (
          <g>
            <path d={arcPath} stroke="var(--accent)" strokeWidth="2.5" fill="none" strokeDasharray="6 5" strokeLinecap="round" />
            <circle cx={a[0]} cy={a[1]} r="18" fill="url(#origin-glow)" />
            <circle cx={a[0]} cy={a[1]} r="6" fill="var(--accent)" />
            <circle cx={a[0]} cy={a[1]} r="2.5" fill="#fff" />
            <circle cx={b[0]} cy={b[1]} r="18" fill="var(--ink)" opacity="0.12" />
            <circle cx={b[0]} cy={b[1]} r="6" fill="var(--ink)" />
            <circle cx={b[0]} cy={b[1]} r="2.5" fill="#fff" />
            {/* tiny plane glyph along the arc midpoint */}
            <g transform={`translate(${(a[0]+b[0])/2 - 8} ${Math.min(a[1], b[1]) - Math.min(140, Math.abs(b[0]-a[0])*0.35+40)/2 - 16})`}>
              <circle r="11" cx="8" cy="8" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
              <path d="M 2 9 L 13 5 L 12 8 L 14 9 L 12 10 L 13 13 Z" fill="var(--accent)" transform="translate(-1 0)" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}

Object.assign(window, {
  T, Icon, Field, SelectField, Pills, Chips, Combo, AirlineMark, DialPicker, SeatRow, Modal, RouteMap
});
