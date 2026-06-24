/* ===== Booking-Confirmation document — 2-page OTA-style receipt =====
   Used both as on-screen preview and rendered to PDF via html2canvas.
   Original SkyGen styling; structure inspired by classic OTA confirmations. */

/* Tunable design tokens for the document */
const DOC_W = 800;
const INK = "#0f1a2e";
const MUTED = "#6b7689";
const LINE = "#dbe1ec";
const LINE_2 = "#eef1f6";
const SOFT = "#f6f8fc";
const BRAND = "#0d7a6b";

/* Small chevron + arrow glyphs as inline SVG (html2canvas-safe) */
function PlaneGlyph({ size = 14, color = INK, flip = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "middle", transform: flip ? "scaleX(-1)" : "none" }}>
      <path d="M2 13l20-8-8 20-2-9z" fill={color} />
    </svg>
  );
}

function ArrowRight({ color = INK }) {
  return (
    <svg width="22" height="10" viewBox="0 0 22 10" style={{ display: "block" }}>
      <path d="M0 5h18M14 1l4 4-4 4" fill="none" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

/* Booking agent identity — original, not a real company */
const AGENT = {
  name: "Altair Travel",
  short: "Altair",
  tel: "1-800-258-2470",
  site: "www.altairtravel.com",
};

/* Brand bar — agent wordmark */
function DocHeader({ booking, passengers, lang, pageIdx, pageCount }) {
  const tr = (k, v) => T(k, lang, v);
  const dir = lang === "ar" ? "rtl" : "ltr";
  const email = passengers.find(p => p.email)?.email
    || synthesizeEmail(passengers[0]?.first, passengers[0]?.last, booking.ref);
  const issued = fmtDate(booking.issueDate, lang);
  return (
    <div dir={dir} style={{
      display: "flex", alignItems: "flex-end", justifyContent: "space-between",
      gap: 16, padding: "26px 36px 18px",
      borderBottom: `1px solid ${LINE}`
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 9,
          background: BRAND, color: "#fff",
          display: "grid", placeItems: "center"
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2 13l20-8-8 20-2-9z" /></svg>
        </div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: ".24em", textTransform: "uppercase", color: BRAND, fontWeight: 700 }}>{AGENT.name}</div>
          <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-.02em", color: INK, lineHeight: 1.1, marginTop: 2 }}>
            {tr("doc_title")}
          </div>
        </div>
      </div>
      <div style={{ textAlign: lang === "ar" ? "start" : "end", fontSize: 11, color: MUTED, lineHeight: 1.55 }}>
        <div>
          <span>{tr("doc_booking")}: </span>
          <b style={{ fontFamily: "JetBrains Mono, monospace", color: INK, fontSize: 13 }}>{booking.ref}</b>
          <span style={{ margin: "0 6px", color: LINE }}>|</span>
          <span>{email}</span>
        </div>
        <div style={{ marginTop: 4 }}>{tr("doc_booked_on")}: <b style={{ color: INK }}>{issued}</b></div>
        <div style={{ marginTop: 4 }}>{tr("doc_page_of", { x: pageIdx, y: pageCount })}</div>
      </div>
    </div>
  );
}

/* A single flight block (used for departing + return) */
function FlightBlock({ heading, flight, seatsByPax, passengers, booking, lang }) {
  const tr = (k, v) => T(k, lang, v);
  const cabin = T(flight.cabin, lang);
  const stopsText = flight.stops === 0 ? tr("doc_nonstop")
    : `${flight.stops} ${flight.stops === 1 ? tr("stop") : tr("stops")}`;
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <div dir={dir} style={{ marginBottom: 18 }}>
      {/* Heading bar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 14px",
        background: SOFT,
        borderInlineStart: `4px solid ${flight.airline.color || INK}`,
        borderRadius: 6
      }}>
        <div style={{ fontWeight: 800, fontSize: 14, color: INK, letterSpacing: "-.01em" }}>
          {heading}
        </div>
        <div style={{ fontSize: 11, color: MUTED }}>
          <span style={{ textTransform: "uppercase", letterSpacing: ".14em" }}>{tr("doc_travel_time")}</span>
          <b style={{ color: INK, marginInlineStart: 8, fontFamily: "JetBrains Mono, monospace" }}>
            {fmtDur(flight.durationMin)}
          </b>
        </div>
      </div>

      {/* Airline + route grid */}
      <div style={{ padding: "14px 14px 6px", display: "grid", gridTemplateColumns: "220px 1fr", gap: 18, alignItems: "start" }}>
        {/* Left: airline */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: flight.airline.color || INK, color: "#fff",
              display: "grid", placeItems: "center",
              fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 12
            }}>{flight.airline.code}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: INK, lineHeight: 1.2 }}>{flight.airline.name}</div>
              <div style={{ fontSize: 11, color: MUTED, fontFamily: "JetBrains Mono, monospace", marginTop: 2 }}>
                Flight {flight.flightNo}
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 8 }}>
            {stopsText} <span style={{ color: LINE, margin: "0 6px" }}>|</span> {cabin}
          </div>
          <div style={{ fontSize: 10, color: "#1f4eb4", marginTop: 6, textDecoration: "underline" }}>
            {tr("doc_baggage_visa")}
          </div>
        </div>

        {/* Right: route */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 14, alignItems: "center" }}>
          {/* Dep */}
          <div>
            <div style={{ fontSize: 11, color: MUTED }}>{fmtDate(flight.date, lang)}</div>
            <div style={{ fontWeight: 800, fontSize: 18, color: INK, marginTop: 2, letterSpacing: "-.01em" }}>
              {flight.dep.airport.city}
            </div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 13, color: INK, marginTop: 3 }}>
              <b>{flight.dep.airport.iata}</b>
              <span style={{ color: MUTED, margin: "0 6px" }}>·</span>
              <span>{fmtTime(flight.dep.time)}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: MUTED, fontSize: 10 }}>
            <ArrowRight color={MUTED} />
            <div style={{ marginTop: 4, textTransform: "uppercase", letterSpacing: ".14em" }}>{tr("doc_nonstop")}</div>
          </div>
          {/* Arr */}
          <div style={{ textAlign: lang === "ar" ? "start" : "end" }}>
            <div style={{ fontSize: 11, color: MUTED }}>{fmtDate(flight.date, lang)}</div>
            <div style={{ fontWeight: 800, fontSize: 18, color: INK, marginTop: 2, letterSpacing: "-.01em" }}>
              {flight.arr.airport.city}
            </div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 13, color: INK, marginTop: 3 }}>
              <b>{flight.arr.airport.iata}</b>
              <span style={{ color: MUTED, margin: "0 6px" }}>·</span>
              <span>{fmtTime(flight.arr.time)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Seats + airport checkin */}
      <div style={{
        margin: "8px 14px 0",
        padding: "10px 14px",
        background: "#fff",
        border: `1px solid ${LINE_2}`,
        borderRadius: 6,
        display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center"
      }}>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "baseline" }}>
          <div style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", letterSpacing: ".14em" }}>
            {tr("doc_seats_selected")}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {passengers.map(p => (
              <div key={p.id} style={{ fontSize: 12, color: INK }}>
                <span style={{ color: MUTED }}>{[p.first, p.last].filter(Boolean).join(" ") || "—"}: </span>
                <b style={{ fontFamily: "JetBrains Mono, monospace" }}>{seatsByPax[p.id]}</b>
              </div>
            ))}
          </div>
        </div>
        <div style={{
          fontSize: 11, fontWeight: 700, color: INK,
          padding: "5px 10px", border: `1px solid ${LINE}`,
          borderRadius: 999, letterSpacing: ".06em"
        }}>{tr("doc_airport_checkin")}</div>
      </div>
    </div>
  );
}

/* Traveler info table + special services */
function TravelerSection({ passengers, booking, flight, lang }) {
  const tr = (k, v) => T(k, lang, v);
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <div dir={dir} style={{ padding: "0 0 4px" }}>
      <SectionHead title={tr("doc_traveler_info")} lang={lang} />
      <div style={{ padding: "0 36px" }}>
        <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.55, marginBottom: 12 }}>
          {tr("doc_traveler_verify")}
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ background: SOFT }}>
              <th style={thStyle(lang)}>#</th>
              <th style={thStyle(lang)}>{tr("doc_eticket_no")}</th>
              <th style={thStyle(lang)}>{tr("doc_traveler_name")}</th>
              <th style={{ ...thStyle(lang), textAlign: lang === "ar" ? "left" : "right" }}>{tr("doc_requests_type")}</th>
            </tr>
          </thead>
          <tbody>
            {passengers.map((p, i) => {
              const t = paxType(paxAge(p)) || "adult";
              return (
                <tr key={p.id} style={{ borderBottom: `1px solid ${LINE_2}` }}>
                  <td style={tdStyle(lang)}>{i + 1}</td>
                  <td style={{ ...tdStyle(lang), fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                    {booking.ticketNumbers[p.id]}
                  </td>
                  <td style={{ ...tdStyle(lang), fontWeight: 700, textTransform: "uppercase", letterSpacing: ".02em" }}>
                    {[p.title, p.first, p.middle, p.last].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td style={{ ...tdStyle(lang), textAlign: lang === "ar" ? "left" : "right" }}>{tr(t)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Special services per pax */}
        <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div>
            <div style={kStyle}>{tr("doc_special_service")}</div>
            <div style={{ fontSize: 12, color: INK, marginTop: 4 }}>
              {passengers.every(p => !p.assist || p.assist.length === 0)
                ? tr("doc_no_special")
                : passengers.map(p => {
                  const list = (p.assist || []).map(a => tr(a)).join(", ");
                  return list ? `${[p.first, p.last].filter(Boolean).join(" ") || tr("passenger")}: ${list}` : null;
                }).filter(Boolean).join(" · ")}
            </div>
          </div>
          <div>
            <div style={kStyle}>{tr("doc_meal_pref")}</div>
            <div style={{ fontSize: 12, color: INK, marginTop: 4 }}>
              {passengers.map(p => `${[p.first, p.last].filter(Boolean).join(" ") || tr("passenger")}: ${tr(p.meal || "standard")}`).join(" · ")}
            </div>
          </div>
        </div>

        {passengers.some(p => baggageFeeUSD(p) > 0) && (
          <div style={{ marginTop: 14 }}>
            <div style={kStyle}>{tr("p_baggage")}</div>
            <div style={{ fontSize: 12, color: INK, marginTop: 4 }}>
              {passengers.map(p => {
                const extra = Math.max(0, Math.min(3, Number(p.bags) || 0));
                const parts = [];
                if (extra) parts.push(`+${extra}`);
                if (p.heavyBag) parts.push(tr("bag_heavy"));
                return parts.length ? `${[p.first, p.last].filter(Boolean).join(" ") || tr("passenger")}: ${parts.join(", ")}` : null;
              }).filter(Boolean).join(" · ")}
            </div>
          </div>
        )}

        <div style={{ marginTop: 16, padding: 10, background: SOFT, borderRadius: 6, fontSize: 10.5, color: MUTED, lineHeight: 1.5 }}>
          {tr("doc_disclaimer")}
        </div>
      </div>
    </div>
  );
}

/* Reusable section header */
function SectionHead({ title, lang }) {
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} style={{
      padding: "16px 36px 10px",
      borderTop: `1px solid ${LINE}`,
      marginTop: 6
    }}>
      <div style={{
        fontSize: 11, fontWeight: 800,
        textTransform: "uppercase", letterSpacing: ".18em",
        color: BRAND
      }}>{title}</div>
    </div>
  );
}

const kStyle = {
  fontSize: 10, color: MUTED, textTransform: "uppercase",
  letterSpacing: ".14em", fontWeight: 700
};
const thStyle = (lang) => ({
  textAlign: lang === "ar" ? "right" : "left",
  padding: "8px 10px",
  fontSize: 10,
  color: MUTED,
  textTransform: "uppercase",
  letterSpacing: ".14em",
  fontWeight: 700,
  borderBottom: `1px solid ${LINE}`
});
const tdStyle = (lang) => ({
  textAlign: lang === "ar" ? "right" : "left",
  padding: "10px 10px",
  color: INK
});

/* Generate a synthetic return flight only if tripType is round */
function syntheticReturn(flight, tripType, returnDate) {
  if (tripType !== "round" || !returnDate) return null;
  // mirror — swap origin/dest, vary times deterministically
  const r = mulberry32(hashStr(flight.id + "|ret"));
  const depMin = Math.floor(r() * 18 * 60) + 5 * 60;
  return {
    ...flight,
    id: flight.id + ":ret",
    flightNo: `${flight.airline.code}${100 + Math.floor(r() * 899)}`,
    dep: { airport: flight.arr.airport, time: depMin },
    arr: { airport: flight.dep.airport, time: depMin + flight.durationMin },
    date: returnDate,
  };
}

/* ===== Page 1: header + flight blocks + traveler info ===== */
function DocPage1({ passengers, flight, returnFlight, booking, lang }) {
  const tr = (k, v) => T(k, lang, v);
  const dir = lang === "ar" ? "rtl" : "ltr";
  return (
    <div dir={dir} style={{
      width: DOC_W,
      background: "#ffffff",
      color: INK,
      fontFamily: lang === "ar" ? "'Tajawal', sans-serif" : "'Inter', sans-serif",
      border: `1px solid ${LINE}`,
      boxSizing: "border-box"
    }}>
      <div style={{ height: 4, background: BRAND }} />
      <DocHeader booking={booking} passengers={passengers} lang={lang} pageIdx={1} pageCount={2} />

      {/* Flight Details */}
      <SectionHead title={tr("doc_flight_details")} lang={lang} />
      <div style={{ padding: "0 36px" }}>
        <FlightBlock
          heading={tr("doc_departing")}
          flight={flight}
          seatsByPax={booking.seats}
          passengers={passengers}
          booking={booking}
          lang={lang}
        />
        {returnFlight && (
          <FlightBlock
            heading={tr("doc_return")}
            flight={returnFlight}
            seatsByPax={booking.seats}
            passengers={passengers}
            booking={booking}
            lang={lang}
          />
        )}
        <div style={{ padding: "0 4px 12px", fontSize: 11, color: MUTED, lineHeight: 1.55 }}>
          {tr("doc_check_rules")}
        </div>
      </div>

      <TravelerSection passengers={passengers} booking={booking} flight={flight} lang={lang} />

      <DocFooter lang={lang} pageIdx={1} pageCount={2} />
    </div>
  );
}

/* ===== Page 2: flight watcher, billing, price details ===== */
function DocPage2({ passengers, flight, returnFlight, booking, payment, currency, override, lang }) {
  const tr = (k, v) => T(k, lang, v);
  const dir = lang === "ar" ? "rtl" : "ltr";

  // Per-type totals
  const prices = pricesForFlight(flight, override);
  const counts = paxCountsFor(passengers);
  const lineItems = [];
  if (counts.adult)  lineItems.push({ key: "adult",  label: tr("doc_adult_ticket"),  n: counts.adult,  unitUSD: prices.adult });
  if (counts.child)  lineItems.push({ key: "child",  label: tr("doc_child_ticket"),  n: counts.child,  unitUSD: prices.child });
  if (counts.infant) lineItems.push({ key: "infant", label: tr("doc_infant_ticket"), n: counts.infant, unitUSD: prices.infant });

  // base/tax split using the same ratio as the original fare structure
  const ratio = flight.taxesUSD / (flight.baseFareUSD + flight.taxesUSD);
  let fareUSD = 0;
  lineItems.forEach(li => { fareUSD += li.unitUSD * li.n; });
  const bagsUSD = passengers.reduce((s, p) => s + baggageFeeUSD(p), 0);
  // NB: flight.perPaxUSD already represents the total per-pax fare for the journey,
  // so we do NOT double the price when a return leg is shown — Review screen behaves the same way.
  const taxUSD = fareUSD * ratio;
  const subtotalUSD = fareUSD - taxUSD;
  const grandUSD = fareUSD + bagsUSD;

  return (
    <div dir={dir} style={{
      width: DOC_W,
      background: "#ffffff",
      color: INK,
      fontFamily: lang === "ar" ? "'Tajawal', sans-serif" : "'Inter', sans-serif",
      border: `1px solid ${LINE}`,
      boxSizing: "border-box"
    }}>
      <div style={{ height: 4, background: BRAND }} />
      <DocHeader booking={booking} passengers={passengers} lang={lang} pageIdx={2} pageCount={2} />

      {/* Flight Watcher info card */}
      <div style={{ padding: "20px 36px 0" }}>
        <div style={{
          padding: 16,
          background: SOFT,
          border: `1px solid ${LINE_2}`,
          borderRadius: 8,
          display: "grid", gridTemplateColumns: "44px 1fr", gap: 12, alignItems: "flex-start"
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: "#fff", border: `1px solid ${LINE}`,
            display: "grid", placeItems: "center"
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="1.6">
              <path d="M12 22a10 10 0 1 0-10-10" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 12V6" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: INK }}>{tr("doc_flight_watcher")}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 4, lineHeight: 1.55 }}>{tr("doc_flight_watcher_body")}</div>
          </div>
        </div>
      </div>

      {/* Billing details */}
      <SectionHead title={`${tr("doc_billing_details")} (${currency})`} lang={lang} />
      <div style={{ padding: "0 36px", fontSize: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", rowGap: 8, columnGap: 14 }}>
          <div style={{ color: MUTED }}>{tr("doc_method")}:</div>
          <div style={{ color: INK }}>
            {tr("doc_credit_card_ending")} <b style={{ fontFamily: "JetBrains Mono, monospace" }}>{payment.last4}</b>
            <span style={{ marginInlineStart: 10, fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: ".14em" }}>{payment.brand}</span>
          </div>
          <div style={{ color: MUTED }}>{tr("doc_email_label")}:</div>
          <div style={{ color: INK }}>{passengers.find(p => p.email)?.email
            || synthesizeEmail(passengers[0]?.first, passengers[0]?.last, booking.ref)}</div>
        </div>
      </div>

      {/* Price details */}
      <SectionHead title={tr("doc_price_details")} lang={lang} />
      <div style={{ padding: "0 36px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <tbody>
            {lineItems.map(li => {
              const lineUSD = li.unitUSD * li.n;
              return (
                <tr key={li.key} style={{ borderBottom: `1px solid ${LINE_2}` }}>
                  <td style={priceTd(lang)}>
                    <b>{li.n}</b> {li.label}{li.n > 1 ? "s" : ""}{returnFlight ? `  (round-trip)` : ""}
                  </td>
                  <td style={priceTdAmt(lang)}>{fmtMoney(convert(lineUSD, currency), currency)}</td>
                </tr>
              );
            })}
            <tr style={{ borderBottom: `1px solid ${LINE_2}` }}>
              <td style={priceTd(lang)}>{tr("doc_subtotal")}</td>
              <td style={priceTdAmt(lang)}>{fmtMoney(convert(subtotalUSD, currency), currency)}</td>
            </tr>
            <tr style={{ borderBottom: `1px solid ${LINE_2}` }}>
              <td style={priceTd(lang)}>{tr("doc_taxes_fees")}</td>
              <td style={priceTdAmt(lang)}>{fmtMoney(convert(taxUSD, currency), currency)}</td>
            </tr>
            {bagsUSD > 0 && (
              <tr style={{ borderBottom: `1px solid ${LINE_2}` }}>
                <td style={priceTd(lang)}>{tr("doc_baggage")}</td>
                <td style={priceTdAmt(lang)}>{fmtMoney(convert(bagsUSD, currency), currency)}</td>
              </tr>
            )}
            <tr style={{ borderTop: `2px solid ${INK}`, borderBottom: `2px solid ${INK}` }}>
              <td style={{ ...priceTd(lang), fontWeight: 800 }}>{tr("doc_flight_total")}</td>
              <td style={{ ...priceTdAmt(lang), fontWeight: 800 }}>{fmtMoney(convert(grandUSD, currency), currency)}</td>
            </tr>
          </tbody>
        </table>

        {/* Total charge — big */}
        <div style={{
          marginTop: 18,
          padding: "16px 18px",
          background: BRAND,
          color: "#fff",
          borderRadius: 8,
          display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <div style={{ fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", opacity: .8 }}>
            {tr("doc_total_charge")}
          </div>
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 28, letterSpacing: "-.02em" }}>
            {fmtMoney(convert(grandUSD, currency), currency)}
          </div>
        </div>
      </div>

      {/* Please note */}
      <SectionHead title={tr("doc_please_note")} lang={lang} />
      <div style={{ padding: "0 36px", fontSize: 11.5, color: INK, lineHeight: 1.7 }}>
        <ul style={{ paddingInlineStart: 18, margin: 0 }}>
          <li>{tr("doc_note_currency", { code: currency })}</li>
          <li>{tr("doc_note_charges")}</li>
          <li>{tr("doc_note_baggage")}</li>
        </ul>
      </div>

      {/* Privacy */}
      <SectionHead title={tr("doc_privacy")} lang={lang} />
      <div style={{ padding: "0 36px 6px", fontSize: 11, color: MUTED }}>
        {tr("doc_privacy_body")}
      </div>

      <DocFooter lang={lang} pageIdx={2} pageCount={2} />
    </div>
  );
}

const priceTd = (lang) => ({
  textAlign: lang === "ar" ? "right" : "left",
  padding: "10px 4px",
  color: INK
});
const priceTdAmt = (lang) => ({
  textAlign: lang === "ar" ? "left" : "right",
  padding: "10px 4px",
  color: INK,
  fontFamily: "JetBrains Mono, monospace",
  fontWeight: 600
});

function DocFooter({ lang, pageIdx, pageCount }) {
  const tr = (k, v) => T(k, lang, v);
  const year = new Date().getFullYear();
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} style={{
      marginTop: 18,
      padding: "12px 36px 18px",
      borderTop: `1px solid ${LINE}`,
      display: "flex", justifyContent: "space-between",
      fontSize: 10, color: MUTED
    }}>
      <div>{tr("doc_copyright", { y: year })}</div>
      <div>— {tr("doc_page_of", { x: pageIdx, y: pageCount })} —</div>
    </div>
  );
}

/* Wrapper that renders the two-page document */
function BookingDoc({ passengers, flight, booking, payment, currency, override, lang, tripType, returnDate }) {
  const returnFlight = syntheticReturn(flight, tripType, returnDate);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <DocPage1 passengers={passengers} flight={flight} returnFlight={returnFlight} booking={booking} lang={lang} />
      <DocPage2 passengers={passengers} flight={flight} returnFlight={returnFlight}
                booking={booking} payment={payment} currency={currency} override={override} lang={lang} />
    </div>
  );
}

Object.assign(window, { BookingDoc, DocPage1, DocPage2, syntheticReturn });
