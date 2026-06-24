/* ===== Step 4 — Review, Ticket preview, PDF/ZIP generation ===== */

const CABIN_ICON = { economy: "briefcase", premium: "lounge", business: "star", first: "crown" };

/* Card type SVG marks (original, not real logos) */
function CardBrand({ kind, size = 32 }) {
  if (kind === "visa") {
    return (
      <svg width={size * 2} height={size} viewBox="0 0 64 32" aria-label="Visa">
        <rect width="64" height="32" rx="5" fill="#1a1f71" />
        <text x="32" y="22" textAnchor="middle" fill="#fff"
              fontFamily="var(--font-mono)" fontWeight="800" fontSize="14" letterSpacing="2">VISA</text>
        <rect x="6" y="6" width="20" height="2" fill="#f7b600" />
      </svg>
    );
  }
  // mastercard-like (two circles)
  return (
    <svg width={size * 2} height={size} viewBox="0 0 64 32" aria-label="Mastercard">
      <rect width="64" height="32" rx="5" fill="#0a1628" />
      <circle cx="26" cy="16" r="9" fill="#eb001b" />
      <circle cx="38" cy="16" r="9" fill="#f79e1b" />
      <path d="M32 8a9 9 0 0 0 0 16 9 9 0 0 0 0-16z" fill="#ff5f00" />
    </svg>
  );
}

/* Live on-screen ticket preview — also the source for html2canvas → PDF */
function TicketView({ passenger, flight, booking, payment, currency, lang, side = "en", override }) {
  const isAR = side === "ar";
  const tr = (k, v) => T(k, isAR ? "ar" : "en", v);
  const cabin = T(flight.cabin, isAR ? "ar" : "en");
  const seat = booking.seats[passenger.id];
  const gate = booking.gate;
  const terminal = booking.terminal;
  const age = paxAge(passenger);
  const ptype = paxType(age) || "adult";
  const prices = pricesForFlight(flight, override);
  // Split per-pax USD into base + tax in the original ratio (baggage is an untaxed add-on)
  const fareUSD = prices[ptype];
  const bagUSD = baggageFeeUSD(passenger);
  const ratio = flight.taxesUSD / (flight.baseFareUSD + flight.taxesUSD);
  const taxUSD = fareUSD * ratio;
  const baseUSD = fareUSD - taxUSD;
  const totalUSD = fareUSD + bagUSD;

  return (
    <div className="ticket-wrap" dir={isAR ? "rtl" : "ltr"}>
      <div className="ticket" style={{ fontFamily: isAR ? "'Tajawal', sans-serif" : "'Inter', sans-serif" }}>
        <div className="head" style={{
          background: `linear-gradient(135deg, ${flight.airline.color} 0%, ${darken(flight.airline.color, 0.45)} 100%)`
        }}>
          <div className="logo">{flight.airline.code}</div>
          <div className="airline-block">
            <div className="name">{flight.airline.name}</div>
            <div className="sub">{tr("e_ticket")}</div>
          </div>
          <div className="grow" />
          <div className="ref">
            <div className="k">{tr("booking_ref")}</div>
            <div className="v">{booking.ref}</div>
          </div>
        </div>

        <div className="strip">
          <span>{tr("ticket_no")}: <b style={{ fontFamily: "var(--font-mono)" }}>{booking.ticketNumbers[passenger.id]}</b></span>
          <span>{tr("issue_date")}: {fmtDate(booking.issueDate, isAR ? "ar" : "en")}</span>
        </div>

        <div className="body">
          <div className="route">
            <div>
              <div className="iata">{flight.dep.airport.iata}</div>
              <div className="city">{flight.dep.airport.city}, {flight.dep.airport.country}</div>
              <div className="time" style={{ marginTop: 6 }}>{fmtTime(flight.dep.time)} · {fmtDate(flight.date, isAR ? "ar" : "en")}</div>
            </div>
            <div className="arc">
              <svg viewBox="0 0 200 30">
                <path d="M 4 20 Q 100 -10 196 20" fill="none" stroke="#0a1628" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="4" cy="20" r="3.5" fill="#0a1628" />
                <circle cx="196" cy="20" r="3.5" fill="#0a1628" />
                <g transform="translate(100 4)" fill="#0a1628">
                  <path d="M-6 4l9-3 1-3 1 3 5 1-5 1 1 4-2-2-5 1z" />
                </g>
              </svg>
              <div className="dur">{fmtDur(flight.durationMin)} · {flight.stops === 0 ? tr("direct") : `${flight.stops} ${flight.stops === 1 ? tr("stop") : tr("stops")}`}</div>
            </div>
            <div style={{ textAlign: isAR ? "start" : "end" }}>
              <div className="iata">{flight.arr.airport.iata}</div>
              <div className="city">{flight.arr.airport.city}, {flight.arr.airport.country}</div>
              <div className="time" style={{ marginTop: 6 }}>{fmtTime(flight.arr.time)} · {fmtDate(flight.date, isAR ? "ar" : "en")}</div>
            </div>
          </div>

          <div className="meta-grid">
            <div className="cell"><div className="k">{tr("flight_no")}</div><div className="v">{flight.flightNo}</div></div>
            <div className="cell"><div className="k">{tr("cabin")}</div><div className="v">{cabin}</div></div>
            <div className="cell"><div className="k">{tr("seat")}</div><div className="v">{seat}</div></div>
            <div className="cell"><div className="k">{tr("gate")}</div><div className="v">{gate}</div></div>
            <div className="cell"><div className="k">{tr("terminal")}</div><div className="v">{terminal}</div></div>
            <div className="cell"><div className="k">{tr("baggage")}</div><div className="v">{flight.baggage}</div></div>
            <div className="cell"><div className="k">{tr("duration")}</div><div className="v">{fmtDur(flight.durationMin)}</div></div>
            <div className="cell"><div className="k">{isAR ? "الطائرة" : "Aircraft"}</div><div className="v">{flight.aircraft}</div></div>
          </div>

          <div className="pass-block">
            <div className="cell" style={{ gridColumn: "1 / -1" }}>
              <div className="k">{tr("passenger")}</div>
              <div className="v" style={{ fontSize: 18 }}>
                {[passenger.title, passenger.first, passenger.middle, passenger.last].filter(Boolean).join(" ").toUpperCase()}
                <span style={{ marginInlineStart: 10, display: "inline-block", padding: "2px 8px", borderRadius: 999, background: "#0a1628", color: "#fff", fontSize: 11, fontWeight: 600, verticalAlign: "middle" }}>
                  {tr(ptype)}
                </span>
              </div>
            </div>
            <div className="cell"><div className="k">{tr("p_age")}</div><div className="v">{passenger.age !== "" && passenger.age != null ? passenger.age : "—"}</div></div>
            <div className="cell"><div className="k">{tr("p_nationality")}</div><div className="v">{passenger.nationality?.flag} {passenger.nationality?.name}</div></div>
            <div className="cell"><div className="k">{tr("p_passport")}</div><div className="v" style={{ fontFamily: "var(--font-mono)" }}>{passenger.passport}</div></div>
            <div className="cell"><div className="k">{tr("p_passport_exp")}</div><div className="v">{fmtDate(passenger.passportExp, isAR ? "ar" : "en")}</div></div>
            {passenger.ff && <div className="cell"><div className="k">{tr("p_ff")}</div><div className="v">{passenger.ff}</div></div>}
            <div className="cell"><div className="k">{tr("p_meal")}</div><div className="v">{tr(passenger.meal)}</div></div>
          </div>
        </div>

        <div className="stub">
          <div>
            <div style={{ fontSize: 10, color: "#5b6779", textTransform: "uppercase", letterSpacing: ".14em" }}>{tr("total")}</div>
            <div className="price-line">
              <span style={{ color: "#5b6779", fontSize: 12 }}>{currency}</span>
              <span className="v">{fmtMoney(convert(totalUSD, currency), currency)}</span>
            </div>
            <div style={{ marginTop: 6, fontSize: 11, color: "#5b6779" }}>
              {tr("base_fare")}: {fmtMoney(convert(baseUSD, currency), currency)} · {tr("taxes")}: {fmtMoney(convert(taxUSD, currency), currency)}
            </div>
            {bagUSD > 0 && (
              <div style={{ marginTop: 4, fontSize: 11, color: "#5b6779" }}>
                {tr("p_baggage")}: {fmtMoney(convert(bagUSD, currency), currency)}
              </div>
            )}
            <div style={{ marginTop: 8, fontSize: 11, color: "#5b6779", display: "flex", alignItems: "center", gap: 6 }}>
              <CardBrand kind={payment.brand} size={18} />
              <span>{tr("name_on_card")} •••• {payment.last4}</span>
            </div>
          </div>
          <div className="barcode">
            <img src={booking.barcodes[passenger.id]} alt="barcode" style={{ width: "100%", display: "block" }} />
          </div>
          <div className="qr">
            <img src={booking.qrs[passenger.id]} alt="qr" style={{ width: 80, height: 80, display: "block" }} />
          </div>
        </div>

        <div className="foot">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>{tr("contact")}: <b>{flight.airline.tel}</b> · <b>{flight.airline.site}</b></div>
            <div>{tr("arabic_side")}</div>
          </div>
          <div style={{ marginTop: 4 }}>{tr("terms_short")}</div>
          <div style={{ marginTop: 4 }}>{tr("footer_note")}</div>
        </div>

        <div className="paid">{tr("paid")}</div>
      </div>
    </div>
  );
}

/* PDF generation — renders the on-screen ticket DOM with html2canvas and writes a 2-page PDF per passenger */
async function renderTicketImage(node) {
  // Wait for fonts to settle
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch {}
  }
  const canvas = await window.html2canvas(node, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
    logging: false,
    width: node.offsetWidth,
    height: node.offsetHeight,
  });
  return canvas.toDataURL("image/jpeg", 0.92);
}

/* Render a React node into a hidden host, return JPEG dataURL */
async function renderReactNodeToJPEG(node) {
  const host = document.createElement("div");
  host.style.cssText = "position: fixed; left: -10000px; top: 0; width: 800px; background: #ffffff;";
  document.body.appendChild(host);
  ReactDOM.render(node, host);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const img = await renderTicketImage(host);
  ReactDOM.unmountComponentAtNode(host);
  host.remove();
  return img;
}

/* Add a JPEG dataURL to a jsPDF page (full-bleed within margins) */
async function addJpegPage(pdf, dataURL, opts = {}) {
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = opts.margin ?? 30;
  const drawW = pageW - margin * 2;
  const im = new Image(); im.src = dataURL; await new Promise(r => im.onload = r);
  const drawH = drawW * im.height / im.width;
  // Scale down if it would overflow the page height
  const finalW = drawH > pageH - margin * 2 ? (pageH - margin * 2) * im.width / im.height : drawW;
  const finalH = drawH > pageH - margin * 2 ? pageH - margin * 2 : drawH;
  const x = (pageW - finalW) / 2;
  pdf.addImage(dataURL, "JPEG", x, margin, finalW, finalH);
}

async function buildBookingPDF({ passengers, flight, booking, payment, currency, override, lang, tripType, returnDate, docOptions }) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

  const p1 = await renderReactNodeToJPEG(
    <DocPage1 passengers={passengers} flight={flight}
              returnFlight={syntheticReturn(flight, tripType, returnDate)}
              booking={booking} lang={lang} docOptions={docOptions} />
  );
  await addJpegPage(pdf, p1);

  pdf.addPage();
  const p2 = await renderReactNodeToJPEG(
    <DocPage2 passengers={passengers} flight={flight}
              returnFlight={syntheticReturn(flight, tripType, returnDate)}
              booking={booking} payment={payment} currency={currency} override={override} lang={lang} docOptions={docOptions} />
  );
  await addJpegPage(pdf, p2);

  return pdf;
}

async function buildPDFForPassenger({ passenger, flight, booking, payment, currency, override, lang, tripType, returnDate, docOptions }) {
  // Single-passenger PDF — same document structure but limited to one traveler row
  return buildBookingPDF({
    passengers: [passenger], flight, booking, payment, currency, override,
    lang: lang || "en", tripType, returnDate, docOptions
  });
}

async function buildCombinedPDF({ passengers, flight, booking, payment, currency, override, lang, tripType, returnDate, docOptions }) {
  // Combined PDF for multiple passengers — one 2-page Booking Confirmation listing all travelers
  return buildBookingPDF({
    passengers, flight, booking, payment, currency, override,
    lang: lang || "en", tripType, returnDate, docOptions
  });
}

/* Cover sheet: itinerary + all passengers + single grand total */
function CombinedCoverSheet({ passengers, flight, booking, payment, currency, override, lang }) {
  const tr = (k, v) => T(k, lang, v);
  const prices = pricesForFlight(flight, override);
  const ratio = flight.taxesUSD / (flight.baseFareUSD + flight.taxesUSD);
  let base = 0, tax = 0, grand = 0;
  passengers.forEach(p => {
    const t = paxType(paxAge(p)) || "adult";
    const per = prices[t];
    grand += per; tax += per * ratio; base += per * (1 - ratio);
  });

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} style={{
      width: 800, background: "#ffffff", color: "#0a1628", padding: 0,
      fontFamily: lang === "ar" ? "'Tajawal', sans-serif" : "'Inter', sans-serif",
      borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 40px rgba(10,22,40,.12)"
    }}>
      <div style={{
        padding: "32px 36px",
        background: `linear-gradient(135deg, ${flight.airline.color} 0%, ${darken(flight.airline.color, 0.45)} 100%)`,
        color: "#fff"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 14, background: "rgba(255,255,255,.16)",
            border: "1px solid rgba(255,255,255,.22)", display: "grid", placeItems: "center",
            fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 22
          }}>{flight.airline.code}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, letterSpacing: ".2em", textTransform: "uppercase", opacity: .85 }}>{tr("summary")}</div>
            <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-.02em", marginTop: 2 }}>{flight.airline.name}</div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 13, opacity: .9, marginTop: 4 }}>
              {flight.flightNo} · {flight.aircraft}
            </div>
          </div>
          <div style={{ textAlign: lang === "ar" ? "start" : "end" }}>
            <div style={{ fontSize: 10, opacity: .8, letterSpacing: ".18em", textTransform: "uppercase" }}>{tr("booking_ref")}</div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 26 }}>{booking.ref}</div>
            <div style={{ fontSize: 11, opacity: .9, marginTop: 4 }}>{tr("issue_date")}: {fmtDate(booking.issueDate, lang)}</div>
          </div>
        </div>
      </div>

      {/* Route */}
      <div style={{ padding: "26px 36px", display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 18, alignItems: "center", borderBottom: "1px dashed #c9d2e3" }}>
        <div>
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 38, letterSpacing: "-.04em" }}>{flight.dep.airport.iata}</div>
          <div style={{ color: "#5b6779", fontSize: 12 }}>{flight.dep.airport.city}, {flight.dep.airport.country}</div>
          <div style={{ fontWeight: 700, fontSize: 18, marginTop: 6 }}>{fmtTime(flight.dep.time)} · {fmtDate(flight.date, lang)}</div>
        </div>
        <div style={{ minWidth: 140 }}>
          <svg viewBox="0 0 200 30" style={{ width: "100%", height: 30 }}>
            <path d="M 4 20 Q 100 -10 196 20" fill="none" stroke="#0a1628" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="4" cy="20" r="3.5" fill="#0a1628" />
            <circle cx="196" cy="20" r="3.5" fill="#0a1628" />
            <g transform="translate(94 4)" fill="#0a1628"><path d="M0 4l9-3 1-3 1 3 5 1-5 1 1 4-2-2-5 1z"/></g>
          </svg>
          <div style={{ textAlign: "center", color: "#5b6779", fontSize: 11, marginTop: 4 }}>
            {fmtDur(flight.durationMin)} · {flight.stops === 0 ? tr("direct") : `${flight.stops} ${flight.stops === 1 ? tr("stop") : tr("stops")}`}
          </div>
        </div>
        <div style={{ textAlign: lang === "ar" ? "start" : "end" }}>
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 38, letterSpacing: "-.04em" }}>{flight.arr.airport.iata}</div>
          <div style={{ color: "#5b6779", fontSize: 12 }}>{flight.arr.airport.city}, {flight.arr.airport.country}</div>
          <div style={{ fontWeight: 700, fontSize: 18, marginTop: 6 }}>{fmtTime(flight.arr.time)} · {fmtDate(flight.date, lang)}</div>
        </div>
      </div>

      {/* Passenger table */}
      <div style={{ padding: "20px 36px" }}>
        <div style={{ fontSize: 11, color: "#5b6779", letterSpacing: ".16em", textTransform: "uppercase", marginBottom: 10 }}>
          {tr("passenger")} · {passengers.length}
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #e3e8f0", color: "#5b6779", fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase" }}>
              <th style={{ textAlign: lang === "ar" ? "right" : "left", padding: "8px 0" }}>{tr("passenger")}</th>
              <th style={{ textAlign: lang === "ar" ? "right" : "left", padding: "8px 0" }}>{tr("seat")}</th>
              <th style={{ textAlign: lang === "ar" ? "right" : "left", padding: "8px 0" }}>{tr("ticket_no")}</th>
              <th style={{ textAlign: lang === "ar" ? "left" : "right", padding: "8px 0" }}>{tr("total")}</th>
            </tr>
          </thead>
          <tbody>
            {passengers.map(p => {
              const t = paxType(paxAge(p)) || "adult";
              const sub = prices[t];
              return (
                <tr key={p.id} style={{ borderBottom: "1px solid #eef1f6" }}>
                  <td style={{ padding: "10px 0" }}>
                    <div style={{ fontWeight: 700 }}>{[p.title, p.first, p.last].filter(Boolean).join(" ") || "—"}</div>
                    <div style={{ color: "#5b6779", fontSize: 11, marginTop: 2 }}>
                      <span style={{ background: "#eef1f6", padding: "1px 8px", borderRadius: 999, marginInlineEnd: 6, fontWeight: 600 }}>{tr(t)}</span>
                      {p.passport}
                    </div>
                  </td>
                  <td style={{ padding: "10px 0", fontFamily: "JetBrains Mono, monospace", fontWeight: 700 }}>{booking.seats[p.id]}</td>
                  <td style={{ padding: "10px 0", fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>{booking.ticketNumbers[p.id]}</td>
                  <td style={{ padding: "10px 0", textAlign: lang === "ar" ? "left" : "right", fontWeight: 700 }}>{fmtMoney(convert(sub, currency), currency)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Grand total block */}
        <div style={{ marginTop: 18, padding: "16px 18px", background: "#f5f7fb", borderRadius: 12, display: "grid", gridTemplateColumns: "1fr auto", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#5b6779" }}>
            <div>{tr("base_fare")}: <b style={{ color: "#0a1628" }}>{fmtMoney(convert(base, currency), currency)}</b></div>
            <div>{tr("taxes")}: <b style={{ color: "#0a1628" }}>{fmtMoney(convert(tax, currency), currency)}</b></div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <span>{tr("name_on_card")} •••• {payment.last4}</span>
              {prices.overridden && <span style={{ background: "#fff1d6", color: "#b45309", padding: "1px 8px", borderRadius: 999, fontSize: 10, fontWeight: 700 }}>{tr("modified")}</span>}
            </div>
          </div>
          <div style={{ textAlign: lang === "ar" ? "left" : "right" }}>
            <div style={{ fontSize: 10, letterSpacing: ".18em", textTransform: "uppercase", color: "#5b6779" }}>{tr("total")}</div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 800, fontSize: 32, letterSpacing: "-.02em", marginTop: 2 }}>
              {fmtMoney(convert(grand, currency), currency)}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14, fontSize: 10, color: "#8794a8", textAlign: "center" }}>
          {tr("footer_note")} · {flight.airline.tel} · {flight.airline.site}
        </div>
      </div>
    </div>
  );
}

function StepReview({ state, dispatch, lang, onBack }) {
  const flight = state.selectedFlight;
  const passengers = state.passengers;
  const [payment, setPayment] = useState({ brand: "visa", last4: "1234" });
  const [previewIdx, setPreviewIdx] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [showAR, setShowAR] = useState(false);
  const [docOpts, setDocOpts] = useState({
    bookedOnEnabled: true, bookedOn: todayISO(),
    emailEnabled: true, email: passengers.find(p => p.email)?.email || "",
    agencyEnabled: true, agency: "Altair Travel",
  });

  /* Booking data — generate once and memoize */
  const booking = useMemo(() => {
    if (!flight) return null;
    const seedBase = `${flight.id}|${passengers.map(p => p.id).join(",")}|${payment.last4}`;
    const ref = bookingRef(seedBase);
    const issueDate = todayISO();
    const gate = randomGate(seedBase);
    const terminal = randomTerminal(seedBase);
    const seats = {}, tnums = {};
    passengers.forEach(p => {
      seats[p.id] = randomSeat(`${seedBase}|${p.id}|seat`, p.seat);
      tnums[p.id] = ticketNumber(flight.airline, `${seedBase}|${p.id}|tn`);
    });
    return { ref, issueDate, gate, terminal, seats, ticketNumbers: tnums, qrs: {}, barcodes: {} };
  }, [flight, passengers, payment.last4]);

  /* Generate QR + barcode data URLs once booking is known */
  const [assetsReady, setAssetsReady] = useState(false);
  useEffect(() => {
    if (!booking || !flight) return;
    let cancel = false;
    (async () => {
      setAssetsReady(false);
      for (const p of passengers) {
        const payload = [
          [p.title, p.first, p.last].filter(Boolean).join(" "),
          flight.flightNo,
          `${flight.dep.airport.iata}-${flight.arr.airport.iata}`,
          flight.date,
          booking.ref
        ].join("|");
        booking.qrs[p.id] = await qrDataURL(payload);
        booking.barcodes[p.id] = barcodeDataURL(booking.ref + booking.ticketNumbers[p.id].replace(/\D/g,"").slice(0,6));
        if (cancel) return;
      }
      setAssetsReady(true);
    })();
    return () => { cancel = true; };
  }, [booking, flight, passengers]);

  if (!flight || !booking) return <div className="card card-pad">No flight selected.</div>;

  const totals = useMemo(() => {
    const prices = pricesForFlight(flight, state.priceOverride);
    const ratio = flight.taxesUSD / (flight.baseFareUSD + flight.taxesUSD);
    let base = 0, tax = 0, fare = 0, bags = 0;
    passengers.forEach(p => {
      const t = paxType(paxAge(p)) || "adult";
      const per = prices[t];
      fare += per;
      tax += per * ratio;
      base += per * (1 - ratio);
      bags += baggageFeeUSD(p);
    });
    return { base, tax, bags, grand: fare + bags, overridden: prices.overridden };
  }, [flight, passengers, state.priceOverride]);

  const randomizeCard = () => {
    const r = mulberry32(Date.now() | 0);
    const last4 = String(Math.floor(r() * 10000)).padStart(4, "0");
    setPayment({ ...payment, last4 });
  };

  async function doGenerate(passenger = null, mode = "default") {
    if (!assetsReady) return;
    setGenerating(true);
    try {
      if (mode === "combined") {
        setProgress({ done: 0, total: passengers.length });
        const pdf = await buildCombinedPDF({ passengers, flight, booking, payment, currency: state.currency,
          override: state.priceOverride, lang, tripType: state.flight.tripType, returnDate: state.flight.ret, docOptions: docOpts });
        pdf.save(`Altair-${booking.ref}-combined.pdf`);
        setProgress({ done: passengers.length, total: passengers.length });
      } else {
        const targets = passenger ? [passenger] : passengers;
        setProgress({ done: 0, total: targets.length });
        if (targets.length === 1) {
          const pdf = await buildPDFForPassenger({ passenger: targets[0], flight, booking, payment,
            currency: state.currency, override: state.priceOverride, lang,
            tripType: state.flight.tripType, returnDate: state.flight.ret, docOptions: docOpts });
          pdf.save(`Altair-${booking.ref}-${targets[0].last || "ticket"}.pdf`);
          setProgress({ done: 1, total: 1 });
        } else {
          const zip = new window.JSZip();
          let done = 0;
          for (const p of targets) {
            const pdf = await buildPDFForPassenger({ passenger: p, flight, booking, payment,
              currency: state.currency, override: state.priceOverride, lang,
              tripType: state.flight.tripType, returnDate: state.flight.ret, docOptions: docOpts });
            const blob = pdf.output("blob");
            zip.file(`Altair-${booking.ref}-${[p.first,p.last].filter(Boolean).join("_") || "passenger"}.pdf`, blob);
            done++;
            setProgress({ done, total: targets.length });
          }
          const content = await zip.generateAsync({ type: "blob" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(content);
          a.download = `Altair-${booking.ref}-tickets.zip`;
          a.click();
          URL.revokeObjectURL(a.href);
        }
      }
    } catch (e) {
      console.error(e);
      alert("PDF generation failed: " + e.message);
    }
    setGenerating(false);
  }

  return (
    <div className="step">
      <h2 className="section-title">{T("review_title", lang)}</h2>
      <p className="section-sub">
        {T("booking_ref", lang)}: <b style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>{booking.ref}</b> · {T("issue_date", lang)}: {fmtDate(booking.issueDate, lang)}
      </p>

      {/* Summary */}
      <div className="card card-pad" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
          <AirlineMark airline={flight.airline} size={44} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{flight.airline.name} · {flight.flightNo}</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>{flight.aircraft} · {T(flight.cabin, lang)}</div>
          </div>
          <div className="grow" />
          <div style={{ textAlign: "end" }}>
            <div style={{ fontWeight: 700, fontSize: 20 }}>
              {flight.dep.airport.iata} <Icon name="arrow-r" size={14} /> {flight.arr.airport.iata}
            </div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>{fmtDate(flight.date, lang)} · {fmtTime(flight.dep.time)} → {fmtTime(flight.arr.time)} · {fmtDur(flight.durationMin)}</div>
          </div>
        </div>

        <div className="divider" />

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: ".1em" }}>
              <th style={{ textAlign: "start", padding: "6px 0" }}>{T("passenger", lang)}</th>
              <th style={{ textAlign: "start", padding: "6px 0" }}>{T("ticket_no", lang)}</th>
              <th style={{ textAlign: "end", padding: "6px 0" }}>{T("total", lang)}</th>
            </tr>
          </thead>
          <tbody>
            {passengers.map(p => {
              const t = paxType(paxAge(p)) || "adult";
              const subtotalUSD = passengerTotalUSD(flight, p, state.priceOverride);
              return (
                <tr key={p.id} style={{ borderTop: "1px solid var(--line-2)" }}>
                  <td style={{ padding: "10px 0" }}>
                    <div style={{ fontWeight: 600 }}>{[p.title, p.first, p.last].filter(Boolean).join(" ") || "—"}</div>
                    <div style={{ color: "var(--muted)", fontSize: 12 }}>
                      <span className={`badge ${t}`}>{T(t, lang)}</span> · {p.passport}
                      {totals.overridden && <span className="badge modified" style={{ marginInlineStart: 6 }}>{T("modified", lang)}</span>}
                    </div>
                  </td>
                  <td style={{ padding: "10px 0", fontFamily: "var(--font-mono)", fontSize: 12 }}>{booking.ticketNumbers[p.id]}</td>
                  <td style={{ padding: "10px 0", textAlign: "end", fontWeight: 600 }}>{fmtMoney(convert(subtotalUSD, state.currency), state.currency)}</td>
                </tr>
              );
            })}
            <tr style={{ borderTop: "2px solid var(--ink)" }}>
              <td colSpan="2" style={{ padding: "12px 0", fontWeight: 700 }}>{T("total", lang)}</td>
              <td style={{ padding: "12px 0", textAlign: "end", fontWeight: 800, fontSize: 18 }}>
                {fmtMoney(convert(totals.grand, state.currency), state.currency)}
              </td>
            </tr>
            <tr>
              <td colSpan="2" style={{ color: "var(--muted)", fontSize: 12, paddingBottom: 4 }}>{T("base_fare", lang)}</td>
              <td style={{ textAlign: "end", color: "var(--muted)", fontSize: 12 }}>{fmtMoney(convert(totals.base, state.currency), state.currency)}</td>
            </tr>
            <tr>
              <td colSpan="2" style={{ color: "var(--muted)", fontSize: 12 }}>{T("taxes", lang)}</td>
              <td style={{ textAlign: "end", color: "var(--muted)", fontSize: 12 }}>{fmtMoney(convert(totals.tax, state.currency), state.currency)}</td>
            </tr>
            {totals.bags > 0 && (
              <tr>
                <td colSpan="2" style={{ color: "var(--muted)", fontSize: 12 }}>{T("p_baggage", lang)}</td>
                <td style={{ textAlign: "end", color: "var(--muted)", fontSize: 12 }}>{fmtMoney(convert(totals.bags, state.currency), state.currency)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Payment */}
      <div className="card card-pad" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 14 }}>{T("payment", lang)}</div>
        <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <Pills
            value={payment.brand}
            onChange={v => setPayment({ ...payment, brand: v })}
            options={[
              { value: "visa", label: "Visa", icon: "credit" },
              { value: "mastercard", label: "Mastercard", icon: "credit" },
            ]}
          />
          <CardBrand kind={payment.brand} size={28} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <Field label={T("card_last4", lang)} value={payment.last4}
                   onChange={v => setPayment({ ...payment, last4: v.replace(/\D/g, "").slice(0, 4) })}
                   maxLength="4" />
          </div>
          <button className="icon-btn" onClick={randomizeCard}><Icon name="settings" size={14} /> {T("randomize", lang)}</button>
        </div>
      </div>

      {/* Document details (optional) */}
      <div className="card card-pad" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>{T("doc_details_title", lang)}</div>
        <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>{T("doc_details_hint", lang)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          {[
            { key: "bookedOn", enKey: "bookedOnEnabled", label: T("opt_booked_on", lang), type: "date" },
            { key: "email", enKey: "emailEnabled", label: T("opt_email", lang), type: "email" },
            { key: "agency", enKey: "agencyEnabled", label: T("opt_agency", lang), type: "text" },
          ].map(f => (
            <div key={f.key}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 10, cursor: "pointer" }}>
                <input type="checkbox" checked={docOpts[f.enKey]}
                       onChange={e => setDocOpts({ ...docOpts, [f.enKey]: e.target.checked })} />
                {T("opt_show", lang)}
              </label>
              <Field label={f.label} type={f.type} value={docOpts[f.key]}
                     onChange={v => setDocOpts({ ...docOpts, [f.key]: v })}
                     disabled={!docOpts[f.enKey]} />
            </div>
          ))}
        </div>
      </div>

      {/* Live booking-confirmation preview */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 700 }}>{lang === "ar" ? "معاينة تأكيد الحجز" : "Booking confirmation preview"}</div>
          <div className="tabs" style={{ marginInlineStart: 12 }}>
            <div className={`tab ${!showAR ? "on" : ""}`} onClick={() => setShowAR(false)}>EN</div>
            <div className={`tab ${showAR ? "on" : ""}`} onClick={() => setShowAR(true)}>عربي</div>
          </div>
          <div className="grow" />
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            {lang === "ar" ? "صفحتان · A4" : "2 pages · A4"}
          </div>
        </div>
        <div className="ticket-frame" style={{ overflow: "auto" }}>
          {assetsReady ? (
            <BookingDoc
              passengers={passengers}
              flight={flight}
              booking={booking}
              payment={payment}
              currency={state.currency}
              override={state.priceOverride}
              lang={showAR ? "ar" : "en"}
              tripType={state.flight.tripType}
              returnDate={state.flight.ret}
              docOptions={docOpts}
            />
          ) : (
            <div style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>{lang === "ar" ? "...جارٍ تجهيز المستند" : "Preparing document…"}</div>
          )}
        </div>
      </div>

      {/* Generate buttons */}
      <div className="card card-pad" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {passengers.length > 1 && (
          <button className="btn primary lg" disabled={!assetsReady || generating} onClick={() => doGenerate(null, "combined")}>
            <Icon name="download" />
            {generating ? `${progress.done}/${progress.total}…` : T("btn_download_combined", lang)}
          </button>
        )}
        <button className={`btn ${passengers.length > 1 ? "ghost" : "primary"} lg`} disabled={!assetsReady || generating} onClick={() => doGenerate()}>
          <Icon name="download" />
          {generating ? `${progress.done}/${progress.total}…` :
            passengers.length > 1 ? T("btn_download_all", lang) : T("btn_download", lang)}
        </button>
        <button className="btn ghost" disabled={!assetsReady || generating} onClick={() => window.print()}>
          <Icon name="print" /> {T("btn_print", lang)}
        </button>
        {passengers.length > 1 && (
          <div style={{ marginInlineStart: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
            {passengers.map(p => (
              <button key={p.id} className="icon-btn" disabled={!assetsReady || generating}
                      onClick={() => doGenerate(p)}>
                <Icon name="download" size={13} /> {[p.first, p.last].filter(Boolean).join(" ") || T("passenger", lang)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="step-foot">
        <button className="btn ghost" onClick={onBack}><Icon name="arrow-l" /> {T("btn_back", lang)}</button>
      </div>
    </div>
  );
}

Object.assign(window, { StepReview, TicketView, CardBrand });
