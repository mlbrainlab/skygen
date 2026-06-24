/* ===== Step 3 — Results & pricing ===== */

function FlightCard({ result, lang, paxCount, currency, isSelected, onSelect, override, onOverride, primary }) {
  const [expanded, setExpanded] = useState(false);

  const counts = paxCount; // {adult, child, infant}
  const prices = pricesForFlight(result, override);
  const baseByType = {
    adult:  result.perPaxUSD,
    child:  Math.round(result.perPaxUSD * 0.75),
    infant: Math.round(result.perPaxUSD * 0.10),
  };
  const overrideUSD = prices.overridden ? { adult: prices.adult, child: prices.child, infant: prices.infant } : null;
  let totalUSD = 0;
  ["adult","child","infant"].forEach(t => { totalUSD += prices[t] * (counts[t] || 0); });

  return (
    <div className={`flight-card ${primary ? "primary" : ""} ${isSelected ? "selected" : ""}`}>
      <div className="flight-row">
        <div className="flight-airline">
          <AirlineMark airline={result.airline} size={44} />
          <div>
            <div style={{ fontWeight: 700 }}>{result.airline.name}</div>
            <div style={{ fontFamily: "var(--font-mono)", color: "var(--muted)", fontSize: 12 }}>{result.flightNo} · {result.aircraft}</div>
          </div>
        </div>

        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "center" }}>
            <div>
              <div className="flight-time">{fmtTime(result.dep.time)}</div>
              <div className="flight-city">{result.dep.airport.iata} · {result.dep.airport.city}</div>
            </div>
            <div style={{ minWidth: 120 }}>
              <div className="flight-line">
                <span className="plane"><Icon name="plane2" size={12} /></span>
              </div>
              <div className="flight-dur">
                {fmtDur(result.durationMin)} · {result.stops === 0 ? T("direct", lang) : `${result.stops} ${result.stops === 1 ? T("stop", lang) : T("stops", lang)}`}
              </div>
            </div>
            <div style={{ textAlign: "end" }}>
              <div className="flight-time">{fmtTime(result.arr.time)}</div>
              <div className="flight-city">{result.arr.airport.iata} · {result.arr.airport.city}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            {result.stops === 0 && <span className="badge success">{T("direct", lang)}</span>}
            {result.stops > 0 && result.layovers.map((l, i) => (
              <span key={i} className="badge">↳ {l.iata}</span>
            ))}
            <span className="badge">{result.baggage}</span>
            <span className={`badge ${result.refundable ? "success" : ""}`}>{result.refundable ? T("refundable", lang) : T("nonref", lang)}</span>
            {overrideUSD && <span className="badge modified">{T("modified", lang)}</span>}
          </div>
        </div>

        <div className="flight-price">
          <div className="price-big">{fmtMoney(convert(totalUSD, currency), currency)}</div>
          <div className="price-sub">{T("total", lang)} · {counts.adult + counts.child + counts.infant} pax</div>
          <button
            className={`btn ${isSelected ? "success" : "primary"}`}
            style={{ marginTop: 10 }}
            onClick={onSelect}
          >
            {isSelected ? <><Icon name="check" /> {T("selected", lang)}</> : T("select_flight", lang)}
          </button>
        </div>
      </div>

      <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px dashed var(--line)", display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <button className="icon-btn ghost" onClick={() => setExpanded(!expanded)}>
          <Icon name="chev" />
          {expanded ? (lang === "ar" ? "إخفاء التفاصيل" : "Hide breakdown") : (lang === "ar" ? "تفاصيل السعر" : "Price breakdown")}
        </button>
        <label style={{ marginInlineStart: "auto", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--muted)" }}>
          <input type="checkbox"
                 checked={!!overrideUSD}
                 onChange={e => {
                   if (e.target.checked) onOverride({ flightId: result.id, usdByType: { ...baseByType } });
                   else onOverride(null);
                 }} />
          {T("override", lang)}
        </label>
      </div>

      {expanded && (
        <div style={{ marginTop: 14, padding: 14, background: "var(--surface-2)", borderRadius: 12 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: ".1em" }}>
                <th style={{ textAlign: "start", padding: "6px 0" }}>{lang === "ar" ? "النوع" : "Type"}</th>
                <th style={{ textAlign: "end", padding: "6px 0" }}>{T("per_pax", lang)}</th>
                <th style={{ textAlign: "end", padding: "6px 0" }}>×</th>
                <th style={{ textAlign: "end", padding: "6px 0" }}>{T("total", lang)}</th>
              </tr>
            </thead>
            <tbody>
              {["adult","child","infant"].map(t => (counts[t] > 0) && (
                <tr key={t}>
                  <td style={{ padding: "6px 0" }}>{T(t, lang)}</td>
                  <td style={{ textAlign: "end", padding: "6px 0" }}>
                    {overrideUSD ? (
                      <input
                        type="number"
                        value={overrideUSD[t]}
                        min="0"
                        onChange={e => onOverride({ flightId: result.id, usdByType: { ...overrideUSD, [t]: Number(e.target.value) }})}
                        style={{ width: 120, padding: "6px 8px", border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface)", color: "var(--ink)", textAlign: "end" }}
                      />
                    ) : fmtMoney(convert(baseByType[t], currency), currency)}
                  </td>
                  <td style={{ textAlign: "end", padding: "6px 0" }}>{counts[t]}</td>
                  <td style={{ textAlign: "end", padding: "6px 0", fontWeight: 600 }}>
                    {fmtMoney(convert((overrideUSD?.[t] ?? baseByType[t]) * counts[t], currency), currency)}
                  </td>
                </tr>
              ))}
              <tr style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "10px 0", fontWeight: 700 }}>{T("total", lang)}</td>
                <td></td><td></td>
                <td style={{ textAlign: "end", padding: "10px 0", fontWeight: 800, fontSize: 16 }}>
                  {fmtMoney(convert(totalUSD, currency), currency)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SearchingState({ origin, dest, lang }) {
  return (
    <div className="search-loading">
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, fontSize: 13, color: "var(--muted)" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{origin?.iata}</span>
        <Icon name="arrow-r" size={14} />
        <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{dest?.iata}</span>
      </div>
      <div className="loading-route">
        <div className="track"></div>
        <div className="pin start"></div>
        <div className="pin end"></div>
        <div className="plane"><Icon name="plane2" size={18} /></div>
      </div>
      <div className="pulse" style={{ fontWeight: 600, fontSize: 15 }}>{T("searching", lang)}</div>
      <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>{T("search_sub", lang)}</div>
    </div>
  );
}

function StepResults({ state, dispatch, lang, onNext, onBack }) {
  const f = state.flight;
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("price");
  const [results, setResults] = useState([]);
  const [nonce, setNonce] = useState(0);

  // pax breakdown {adult, child, infant}
  const paxCount = useMemo(() => paxCountsFor(state.passengers), [state.passengers]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      const r = generateFlights({
        origin: f.origin, dest: f.dest, date: f.depart,
        cabin: f.cabin,
        paxCount: state.passengers.length,
        selectedAirline: f.anyAirline ? null : f.airline,
        allowAny: f.anyAirline,
        nonce
      });
      setResults(r);
      setLoading(false);
    }, 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce]);

  const primary = results.find(r => r.isPrimary);
  const alternatives = results.filter(r => !r.isPrimary);

  // sort
  const sorted = useMemo(() => {
    const arr = [...alternatives];
    if (sort === "price") arr.sort((a, b) => a.perPaxUSD - b.perPaxUSD);
    if (sort === "dur")   arr.sort((a, b) => a.durationMin - b.durationMin);
    if (sort === "time")  arr.sort((a, b) => a.dep.time - b.dep.time);
    return arr;
  }, [alternatives, sort]);

  if (loading) {
    return (
      <div className="step">
        <h2 className="section-title">{T("step_results", lang)}</h2>
        <div className="card card-pad">
          <SearchingState origin={f.origin} dest={f.dest} lang={lang} />
        </div>
      </div>
    );
  }

  // No selected-airline match — show notice
  const noMatchNotice = !f.anyAirline && f.airline && !primary;

  return (
    <div className="step">
      <h2 className="section-title">{T("step_results", lang)}</h2>
      <p className="section-sub">
        {f.origin?.city} → {f.dest?.city} · {fmtDate(f.depart, lang)} · {T(f.cabin, lang)} · {paxCount.adult + paxCount.child + paxCount.infant} pax
      </p>

      {/* Sort + currency + refresh */}
      <div className="card card-pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <div className="tabs">
          {[
            { v: "price", l: T("sort_price", lang) },
            { v: "dur",   l: T("sort_dur", lang) },
            { v: "time",  l: T("sort_time", lang) },
          ].map(t => (
            <div key={t.v} className={`tab ${sort === t.v ? "on" : ""}`} onClick={() => setSort(t.v)}>{t.l}</div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button className="icon-btn" onClick={() => setNonce(nonce + 1)} aria-label="Refresh">
            <Icon name="refresh" /> {lang === "ar" ? "تحديث" : "Refresh"}
          </button>
          <span style={{ color: "var(--muted)", fontSize: 13 }}>{T("currency", lang)}</span>
          <select value={state.currency} onChange={e => dispatch({ type: "set_currency", code: e.target.value })}
                  style={{ height: 38, padding: "0 12px", border: "1px solid var(--line)", borderRadius: 10, background: "var(--surface)", color: "var(--ink)", fontFamily: '"saudi_riyal", var(--font-body), sans-serif' }}>
            {window.CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
          </select>
        </div>
      </div>

      {noMatchNotice && (
        <div className="notice" style={{ marginBottom: 16 }}>
          <Icon name="info" />
          <div>{T("no_match", lang, { airline: f.airline.name })}</div>
        </div>
      )}

      {primary && (
        <FlightCard
          result={primary}
          lang={lang}
          paxCount={paxCount}
          currency={state.currency}
          isSelected={state.selectedFlight?.id === primary.id}
          onSelect={() => dispatch({ type: "select_flight", flight: primary })}
          override={state.priceOverride}
          onOverride={(o) => dispatch({ type: "set_override", override: o })}
          primary
        />
      )}

      <div style={{ marginTop: 22, marginBottom: 12, fontWeight: 700, fontSize: 16 }}>{T("compare_title", lang)}</div>

      {sorted.map(r => (
        <FlightCard
          key={r.id}
          result={r}
          lang={lang}
          paxCount={paxCount}
          currency={state.currency}
          isSelected={state.selectedFlight?.id === r.id}
          onSelect={() => dispatch({ type: "select_flight", flight: r })}
          override={state.priceOverride}
          onOverride={(o) => dispatch({ type: "set_override", override: o })}
        />
      ))}

      <div className="step-foot">
        <button className="btn ghost" onClick={onBack}><Icon name="arrow-l" /> {T("btn_back", lang)}</button>
        <div className="grow" />
        <button className="btn primary lg" disabled={!state.selectedFlight} onClick={onNext}>
          {T("btn_next", lang)} <Icon name="arrow-r" />
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { StepResults, FlightCard });
