/* ===== Step 2 — Flight selection (airline, route, dates, cabin) ===== */

function AirlineGrid({ airlines, selectedCode, onPick, lang }) {
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 200);
  const filtered = useMemo(() => {
    const s = (dq || "").trim().toLowerCase();
    if (!s) return airlines;
    return airlines.filter(a => a.name.toLowerCase().includes(s) || a.code.toLowerCase().includes(s));
  }, [dq, airlines]);

  return (
    <div>
      <div className="field" style={{ marginBottom: 12 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder=" " />
        <label>{T("search_airlines", lang)}</label>
      </div>
      <div className="airline-grid">
        {filtered.map(a => (
          <div key={a.code}
               className={`airline-tile ${selectedCode === a.code ? "on" : ""}`}
               onClick={() => onPick(a)}>
            <AirlineMark airline={a} size={38} />
            <div style={{ minWidth: 0 }}>
              <div className="airline-name" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
              <div className="airline-iata">{a.code} · {a.region}</div>
            </div>
            {selectedCode === a.code && <span className="airline-check"><Icon name="check" size={12} /></span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function AirportCombo({ label, value, onChange, lang, error }) {
  return (
    <Combo
      label={label}
      value={value}
      onChange={onChange}
      items={window.AIRPORTS}
      placeholder={T("search_airports", lang)}
      search={(a) => `${a.iata} ${a.name} ${a.city} ${a.country}`}
      render={(a, sel) => ({
        key: a.iata,
        left: a.flag,
        title: sel ? `${a.flag} ${a.city} (${a.iata})` : `${a.city} · ${a.name}`,
        sub: `${a.iata} · ${a.country}`,
        text: `${a.flag} ${a.city} (${a.iata})`
      })}
      error={error}
    />
  );
}

function StepFlight({ state, dispatch, lang, onNext, onBack, attemptedNext }) {
  const f = state.flight;
  const set = (patch) => dispatch({ type: "update_flight", data: patch });

  const errs = attemptedNext ? validateFlight(f, lang) : {};

  return (
    <div className="step">
      <h2 className="section-title">{T("step_flight", lang)}</h2>
      <p className="section-sub">{T("select_airline", lang)} · {T("origin", lang)} → {T("destination", lang)}</p>

      {/* Airline grid */}
      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
          <div style={{ fontWeight: 600 }}>{T("select_airline", lang)}</div>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--muted)", fontSize: 13 }}>
            <input type="checkbox" checked={f.anyAirline} onChange={e => set({ anyAirline: e.target.checked, airline: null })} />
            {T("any_airline", lang)}
          </label>
        </div>
        {!f.anyAirline && (
          <AirlineGrid airlines={window.AIRLINES} selectedCode={f.airline?.code} onPick={a => set({ airline: a })} lang={lang} />
        )}
        {f.anyAirline && (
          <div className="notice"><Icon name="info" />
            {lang === "ar"
              ? "سنُظهر نتائج من جميع الشركات المتاحة في الخطوة التالية."
              : "Results will combine offers from every airline below in the next step."}
          </div>
        )}
        {errs.airline && <div className="field-err" style={{ marginTop: 8 }}>{errs.airline}</div>}
      </div>

      {/* Trip type */}
      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", justifyContent: "space-between" }}>
          <Pills
            value={f.tripType}
            onChange={v => set({ tripType: v })}
            options={[
              { value: "oneway", label: T("trip_oneway", lang), icon: "arrow-r" },
              { value: "round",  label: T("trip_round", lang),  icon: "swap" },
              { value: "multi",  label: T("trip_multi", lang),  icon: "globe" },
            ]}
          />
          <Pills
            value={f.cabin}
            onChange={v => set({ cabin: v })}
            options={[
              { value: "economy",  label: T("economy", lang),  icon: "briefcase" },
              { value: "premium",  label: T("premium", lang),  icon: "lounge" },
              { value: "business", label: T("business", lang), icon: "star" },
              { value: "first",    label: T("first", lang),    icon: "crown" },
            ]}
          />
        </div>

        {/* Legs */}
        {f.tripType !== "multi" && (
          <>
            <div className="grid cols-2" style={{ marginTop: 18, alignItems: "start" }}>
              <AirportCombo label={T("origin", lang)} value={f.origin} onChange={v => set({ origin: v })} lang={lang} error={errs.origin} />

              <div style={{ display: "flex", alignItems: "stretch", gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <AirportCombo label={T("destination", lang)} value={f.dest} onChange={v => set({ dest: v })} lang={lang} error={errs.dest} />
                </div>
                <button
                  className="icon-btn"
                  style={{ height: 52, alignSelf: "flex-start", flex: "0 0 auto" }}
                  onClick={() => set({ origin: f.dest, dest: f.origin })}
                  aria-label={T("btn_swap", lang)}
                >
                  <Icon name="swap" />
                </button>
              </div>
            </div>

            <div className={`grid ${f.tripType === "round" ? "cols-2" : "cols-1"}`} style={{ marginTop: 12, alignItems: "start" }}>
              <Field type="date" label={T("date_dep", lang)} value={f.depart}
                     onChange={v => set({ depart: v })}
                     error={errs.depart} valid={!!f.depart}
                     min={todayISO()} />

              {f.tripType === "round" && (
                <Field type="date" label={T("date_ret", lang)} value={f.ret}
                       onChange={v => set({ ret: v })}
                       error={errs.ret} valid={!!f.ret}
                       min={f.depart || todayISO()} />
              )}
            </div>

            {f.tripType === "round" && (
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--muted)", fontSize: 13, marginTop: 12 }}>
                <input type="checkbox" checked={f.flex} onChange={e => set({ flex: e.target.checked })} />
                {T("flex", lang)}
              </label>
            )}
          </>
        )}

        {f.tripType === "multi" && (
          <div style={{ marginTop: 18 }}>
            {f.legs.map((leg, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".1em" }}>{T("leg", lang)} {i + 1}</div>
                  {f.legs.length > 1 && (
                    <button className="icon-btn ghost" onClick={() => set({ legs: f.legs.filter((_, j) => j !== i) })}>
                      <Icon name="trash" size={14} />
                    </button>
                  )}
                </div>
                <div className="grid cols-3">
                  <AirportCombo label={T("origin", lang)} value={leg.origin}
                                onChange={v => set({ legs: f.legs.map((l, j) => j === i ? { ...l, origin: v } : l) })} lang={lang} />
                  <AirportCombo label={T("destination", lang)} value={leg.dest}
                                onChange={v => set({ legs: f.legs.map((l, j) => j === i ? { ...l, dest: v } : l) })} lang={lang} />
                  <Field type="date" label={T("date_dep", lang)} value={leg.date}
                         onChange={v => set({ legs: f.legs.map((l, j) => j === i ? { ...l, date: v } : l) })}
                         min={todayISO()} />
                </div>
              </div>
            ))}
            {f.legs.length < 6 && (
              <button className="icon-btn" onClick={() => set({ legs: [...f.legs, { origin: null, dest: null, date: "" }] })}>
                <Icon name="plus" /> {T("leg_add", lang)}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Route map */}
      {f.origin && f.dest && (
        <div className="card card-pad" style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
            <div style={{ fontWeight: 600 }}>{f.origin.city} <Icon name="arrow-r" size={14} /> {f.dest.city}</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>
              {Math.round(haversine(f.origin, f.dest))} km · ~{fmtDur(Math.max(60, Math.round(haversine(f.origin, f.dest) / 800 * 60 + 45)))}
            </div>
          </div>
          <RouteMap origin={f.origin} dest={f.dest} />
        </div>
      )}

      <div className="step-foot">
        <button className="btn ghost" onClick={onBack}><Icon name="arrow-l" /> {T("btn_back", lang)}</button>
        <div className="grow" />
        <button className="btn primary lg" onClick={onNext}>
          {T("btn_search", lang)} <Icon name="search" />
        </button>
      </div>
    </div>
  );
}

function validateFlight(f, lang) {
  const e = {};
  if (!f.anyAirline && !f.airline) e.airline = T("err_required", lang);
  if (f.tripType !== "multi") {
    if (!f.origin) e.origin = T("err_required", lang);
    if (!f.dest)   e.dest   = T("err_required", lang);
    if (!f.depart) e.depart = T("err_required", lang);
    if (f.tripType === "round" && !f.ret) e.ret = T("err_required", lang);
  } else {
    // basic check
    if (!f.legs[0]?.origin || !f.legs[0]?.dest || !f.legs[0]?.date) e.origin = T("err_required", lang);
  }
  return e;
}

Object.assign(window, { StepFlight, validateFlight });
