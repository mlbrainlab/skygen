/* ===== App shell — header, progress, step controller ===== */

function reducer(state, action) {
  switch (action.type) {
    case "add_pax":
      return { ...state, passengers: [...state.passengers, emptyPassenger()] };
    case "remove_pax":
      return { ...state, passengers: state.passengers.filter(p => p.id !== action.id) };
    case "update_pax":
      return { ...state, passengers: state.passengers.map(p => p.id === action.id ? action.data : p) };
    case "update_flight":
      return { ...state, flight: { ...state.flight, ...action.data } };
    case "select_flight":
      return { ...state, selectedFlight: action.flight };
    case "set_override":
      return { ...state, priceOverride: action.override };
    case "set_currency":
      return { ...state, currency: action.code };
    case "step":
      return { ...state, step: action.n, attemptedNext: false };
    case "attempt_next":
      return { ...state, attemptedNext: true };
    case "reset":
      return makeInitialState();
    default:
      return state;
  }
}

function makeInitialState() {
  return {
    passengers: [emptyPassenger()],
    flight: {
      airline: null,
      anyAirline: false,
      tripType: "oneway",
      origin: null,
      dest: null,
      depart: plusDaysISO(14),
      ret: plusDaysISO(21),
      flex: false,
      cabin: "economy",
      legs: [{ origin: null, dest: null, date: plusDaysISO(14) }]
    },
    selectedFlight: null,
    priceOverride: null,
    currency: "USD",
    step: 1,
    attemptedNext: false
  };
}

const INITIAL_STATE = makeInitialState();

function ProgressBar({ step, lang }) {
  const labels = [
    T("step_passengers", lang),
    T("step_flight", lang),
    T("step_results", lang),
    T("step_review", lang)
  ];
  return (
    <div className="progress">
      {labels.map((label, i) => {
        const n = i + 1;
        const active = step === n;
        const done = step > n;
        return (
          <div key={n} className={`progress-step ${active ? "active" : ""} ${done ? "done" : ""}`}>
            <div className="progress-num">{done ? <Icon name="check" size={14} /> : n}</div>
            <div className="progress-label">
              <span className="k">{T("step_n_of", lang, { n, t: 4 })}</span>
              <span className="v">{label}</span>
            </div>
            {active && <div className="progress-bar" style={{ width: "100%" }} />}
          </div>
        );
      })}
    </div>
  );
}

function ApiPanel({ open, onClose, lang, config, setConfig, palette, setPalette, font, setFont, theme }) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title={T("settings", lang)}>
      {/* Appearance */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14, textTransform: "uppercase", letterSpacing: ".1em", color: "var(--muted)" }}>
          {T("appearance_title", lang)}
        </div>
        <div style={{ marginBottom: 14, fontSize: 13, color: "var(--muted)" }}>{T("palette", lang)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 20 }}>
          {window.PALETTES.map(p => {
            const swatch = (theme === "dark" ? p.dark : p.light);
            const on = palette === p.id;
            return (
              <div key={p.id}
                   onClick={() => setPalette(p.id)}
                   style={{
                     cursor: "pointer", padding: 14, borderRadius: 12,
                     border: `2px solid ${on ? "var(--accent)" : "var(--line)"}`,
                     background: "var(--surface)",
                     boxShadow: on ? "0 0 0 4px rgba(var(--accent-rgb), 0.15)" : "none",
                     transition: "all .15s ease"
                   }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: swatch["--accent"] }} />
                  <div style={{ width: 16, height: 32, borderRadius: 6, background: swatch["--ink"] }} />
                  <div style={{ width: 16, height: 32, borderRadius: 6, background: swatch["--surface-2"], border: "1px solid var(--line)" }} />
                  <div style={{ width: 16, height: 32, borderRadius: 6, background: swatch["--bg"], border: "1px solid var(--line)" }} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
              </div>
            );
          })}
        </div>

        <div style={{ marginBottom: 10, fontSize: 13, color: "var(--muted)" }}>{T("font", lang)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { id: "system",  label: T("font_system", lang),  fam: "'Inter', system-ui, sans-serif", weights: "Inter · Tajawal" },
            { id: "thmanyah", label: T("font_thmanyah", lang), fam: "'Thmanyah', serif", weights: "Thmanyah Serif Display" },
          ].map(opt => {
            const on = font === opt.id;
            return (
              <div key={opt.id}
                   onClick={() => setFont(opt.id)}
                   style={{
                     cursor: "pointer", padding: 16, borderRadius: 12,
                     border: `2px solid ${on ? "var(--accent)" : "var(--line)"}`,
                     background: "var(--surface)",
                     boxShadow: on ? "0 0 0 4px rgba(var(--accent-rgb), 0.15)" : "none",
                   }}>
                <div style={{ fontFamily: opt.fam, fontSize: 28, fontWeight: 700, lineHeight: 1, marginBottom: 8 }}>Aa</div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{opt.label}</div>
                <div style={{ color: "var(--muted)", fontSize: 11, marginTop: 2 }}>{opt.weights}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ height: 1, background: "var(--line)", margin: "20px -20px" }} />

      <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14, textTransform: "uppercase", letterSpacing: ".1em", color: "var(--muted)" }}>
        {T("api_panel_title", lang)}
      </div>
      <div className="notice" style={{ marginBottom: 16 }}>
        <Icon name="info" />
        <div>{T("api_panel_hint", lang)}</div>
      </div>
      <div className="grid cols-2">
        <SelectField
          label={T("api_provider", lang)}
          value={config.provider}
          onChange={v => setConfig({ ...config, provider: v })}
          options={[
            { value: "demo", label: "SkyGen demo engine" },
            { value: "amadeus", label: "Amadeus (test)" },
            { value: "aviationstack", label: "AviationStack" },
            { value: "opensky", label: "OpenSky Network" },
          ]}
        />
        <Field label={T("api_key", lang)} value={config.key} onChange={v => setConfig({ ...config, key: v })} type="password" />
      </div>
      <div style={{ marginTop: 14, fontSize: 13, color: "var(--muted)" }}>
        Status: <b style={{ color: config.provider === "demo" ? "var(--ink)" : "var(--accent)" }}>
          {config.provider === "demo" ? T("api_status_demo", lang) : T("api_status_live", lang)}
        </b>
      </div>
    </Modal>
  );
}

function App() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState("light");
  const [palette, setPalette] = useState("cobalt");
  const [font, setFont] = useState("system");
  const [apiOpen, setApiOpen] = useState(false);
  const [apiConfig, setApiConfig] = useState({ provider: "demo", key: "" });

  useEffect(() => {
    document.body.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.body.setAttribute("data-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Apply palette CSS variables
  useEffect(() => {
    const p = window.PALETTES.find(x => x.id === palette) || window.PALETTES[0];
    const vars = theme === "dark" ? p.dark : p.light;
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }, [palette, theme]);

  // Apply font selection
  useEffect(() => {
    const root = document.documentElement;
    if (font === "thmanyah") {
      root.style.setProperty("--font-body", "'Thmanyah', 'Inter', serif");
      root.style.setProperty("--font-body-rtl", "'Thmanyah', 'Tajawal', serif");
      root.style.setProperty("--font-display", "'Thmanyah', serif");
    } else {
      root.style.setProperty("--font-body", "var(--font-en)");
      root.style.setProperty("--font-body-rtl", "var(--font-ar)");
      root.style.setProperty("--font-display", "var(--font-en)");
    }
  }, [font]);

  const goNext = () => {
    if (state.step === 1) {
      const anyErr = state.passengers.some(p => Object.keys(validatePassenger(p, lang)).length > 0);
      if (anyErr) { dispatch({ type: "attempt_next" }); return; }
      dispatch({ type: "step", n: 2 });
    } else if (state.step === 2) {
      const errs = validateFlight(state.flight, lang);
      if (Object.keys(errs).length) { dispatch({ type: "attempt_next" }); return; }
      dispatch({ type: "step", n: 3 });
    } else if (state.step === 3) {
      if (!state.selectedFlight) { dispatch({ type: "attempt_next" }); return; }
      dispatch({ type: "step", n: 4 });
    }
  };
  const goBack = () => dispatch({ type: "step", n: Math.max(1, state.step - 1) });
  const goTo = (n) => {
    // allow back-navigation; forward only if prior steps are valid
    if (n <= state.step) dispatch({ type: "step", n });
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-row">
          <div className="brand">
            <div className="brand-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2 13l20-8-8 20-2-9z"/></svg>
            </div>
            <div>
              <div>{T("app", lang)}</div>
              <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 500 }}>{T("tagline", lang)}</div>
            </div>
          </div>
          <div className="header-spacer" />
          <div className="header-actions">
            <button className="icon-btn" onClick={() => {
                      if (window.confirm(T("reset_confirm", lang))) dispatch({ type: "reset" });
                    }} aria-label={T("reset", lang)}>
              <Icon name="trash" /> <span className="hide-sm">{T("reset", lang)}</span>
            </button>
            <button className="icon-btn" onClick={() => window.location.reload()} aria-label={T("reload", lang)}>
              <Icon name="refresh" /> <span className="hide-sm">{T("reload", lang)}</span>
            </button>
            <button className="icon-btn" onClick={() => setApiOpen(true)} aria-label={T("settings", lang)}>
              <Icon name="settings" /> <span style={{ display: "none" }} className="hide-sm">{T("settings", lang)}</span>
            </button>
            <button className="icon-btn" onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                    aria-label={theme === "light" ? T("dark", lang) : T("light", lang)}>
              <Icon name={theme === "light" ? "moon" : "sun"} />
            </button>
            <button className="icon-btn primary" onClick={() => setLang(lang === "en" ? "ar" : "en")}
                    aria-label="Toggle language">
              <Icon name="globe" /> {lang === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>
      </header>

      <main className="shell">
        <ProgressBar step={state.step} lang={lang} />

        {/* Quick nav (clickable progress) */}
        <div style={{ display: "none" }}>
          {[1,2,3,4].map(n => <button key={n} onClick={() => goTo(n)}>{n}</button>)}
        </div>

        {state.step === 1 && (
          <StepPassengers state={state} dispatch={dispatch} lang={lang} onNext={goNext}
                          attemptedNext={state.attemptedNext} />
        )}
        {state.step === 2 && (
          <StepFlight state={state} dispatch={dispatch} lang={lang} onNext={goNext} onBack={goBack}
                      attemptedNext={state.attemptedNext} />
        )}
        {state.step === 3 && (
          <StepResults state={state} dispatch={dispatch} lang={lang} onNext={goNext} onBack={goBack} />
        )}
        {state.step === 4 && (
          <StepReview state={state} dispatch={dispatch} lang={lang} onBack={goBack} />
        )}
      </main>

      <ApiPanel open={apiOpen} onClose={() => setApiOpen(false)} lang={lang}
                config={apiConfig} setConfig={setApiConfig}
                palette={palette} setPalette={setPalette}
                font={font} setFont={setFont} theme={theme} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
