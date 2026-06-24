/* ===== Utils — formatting, validation, mock flight engine, currency, RNG ===== */

const { useState, useEffect, useMemo, useRef, useReducer, useCallback } = React;

/* Deterministic PRNG — same inputs → same flight results */
function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(seed) {
  return function() {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Great-circle distance (km) */
function haversine(a, b) {
  if (!a || !b) return 0;
  const R = 6371, toRad = x => x * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s1 = Math.sin(dLat/2), s2 = Math.sin(dLng/2);
  const x = s1*s1 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*s2*s2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
}

function fmtTime(mins) {
  mins = ((mins % (24*60)) + 24*60) % (24*60);
  const h = Math.floor(mins/60), m = mins%60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
}
function fmtDur(mins) {
  const h = Math.floor(mins/60), m = Math.round(mins%60);
  return `${h}h ${String(m).padStart(2,"0")}m`;
}
function fmtDate(iso, locale="en") {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
function todayISO() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString().slice(0,10);
}
function plusDaysISO(days) {
  const d = new Date(); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0,10);
}

/* Currency conversion using static rates (USD base). Live look-up could plug in here. */
function convert(amountUSD, target) {
  const c = window.CURRENCIES.find(x => x.code === target) || window.CURRENCIES[0];
  return amountUSD * c.rate;
}
function fmtMoney(amount, code) {
  const c = window.CURRENCIES.find(x => x.code === code) || window.CURRENCIES[0];
  const n = Number(amount).toLocaleString("en-US", { maximumFractionDigits: code === "JPY" ? 0 : 2, minimumFractionDigits: code === "JPY" ? 0 : 2 });
  // SAR uses the new official Riyal symbol, rendered via the embedded webfont (symbol left of the numeral)
  if (code === "SAR") {
    return <React.Fragment><span className="sar-sign">{c.symbol}</span> {n}</React.Fragment>;
  }
  return `${c.symbol} ${n}`;
}

/* ----- Pricing (override-aware) -----
   Returns USD per-passenger-type prices for a flight, applying override if it matches. */
function pricesForFlight(flight, override) {
  const base = {
    adult:  flight.perPaxUSD,
    child:  Math.round(flight.perPaxUSD * 0.75),
    infant: Math.round(flight.perPaxUSD * 0.10),
  };
  const ov = (override && override.flightId === flight.id) ? override.usdByType : null;
  return {
    adult:  ov?.adult  != null ? ov.adult  : base.adult,
    child:  ov?.child  != null ? ov.child  : base.child,
    infant: ov?.infant != null ? ov.infant : base.infant,
    overridden: !!ov
  };
}
function paxCountsFor(passengers) {
  let adults = 0, children = 0, infants = 0;
  passengers.forEach(p => {
    const t = paxType(paxAge(p)) || "adult";
    if (t === "adult") adults++;
    else if (t === "child") children++;
    else infants++;
  });
  return { adult: adults, child: children, infant: infants };
}
/* For a single passenger return their USD total under current override */
function passengerTotalUSD(flight, passenger, override) {
  const t = paxType(paxAge(passenger)) || "adult";
  return pricesForFlight(flight, override)[t] + baggageFeeUSD(passenger);
}
/* Simple hex darken — replaces color-mix(in oklch, …) which html2canvas can't parse */
function darken(hex, ratio = 0.45) {
  let h = String(hex || "#000000").replace("#", "");
  if (h.length === 3) h = h.split("").map(c => c + c).join("");
  const num = parseInt(h, 16);
  let r = (num >> 16) & 0xff, g = (num >> 8) & 0xff, b = num & 0xff;
  r = Math.max(0, Math.round(r * (1 - ratio)));
  g = Math.max(0, Math.round(g * (1 - ratio)));
  b = Math.max(0, Math.round(b * (1 - ratio)));
  return `#${((1<<24) | (r<<16) | (g<<8) | b).toString(16).slice(1)}`;
}

/* Random ID helpers */
function bookingRef(seedStr) {
  const ch = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rnd = mulberry32(hashStr(seedStr || String(Math.random())));
  let out = "";
  for (let i = 0; i < 6; i++) out += ch[Math.floor(rnd() * ch.length)];
  return out;
}
/* Real-format IATA e-ticket number: 3-digit airline accounting prefix + 10 digits.
   Display as "PPP-AA-NNNNNNNNNN" with airline IATA in the middle for readability. */
function ticketNumber(airline, seedStr) {
  const rnd = mulberry32(hashStr(seedStr));
  let body = "";
  for (let i = 0; i < 10; i++) body += Math.floor(rnd() * 10);
  const prefix = airline.prefix || "000";
  return `${prefix}-${airline.code}-${body}`;
}
/* Compact 13-digit form used on barcodes */
function ticketNumberCompact(airline, seedStr) {
  const rnd = mulberry32(hashStr(seedStr + "|c"));
  let body = "";
  for (let i = 0; i < 10; i++) body += Math.floor(rnd() * 10);
  return `${airline.prefix || "000"}${body}`;
}
function randomGate(seedStr) {
  const rnd = mulberry32(hashStr(seedStr || "g"));
  const letters = "ABCDEF";
  return `${letters[Math.floor(rnd()*letters.length)]}${Math.floor(rnd()*40)+1}`;
}
function randomSeat(rowSeed, preference) {
  const rnd = mulberry32(hashStr(rowSeed));
  const row = Math.floor(rnd()*30) + 8;
  let col;
  if (preference === "window") col = rnd() < .5 ? "A" : "F";
  else if (preference === "aisle") col = rnd() < .5 ? "C" : "D";
  else if (preference === "middle") col = rnd() < .5 ? "B" : "E";
  else col = "ABCDEF"[Math.floor(rnd()*6)];
  return `${row}${col}`;
}
function randomTerminal(seedStr) {
  const rnd = mulberry32(hashStr(seedStr || "t"));
  return String(Math.floor(rnd()*4) + 1);
}

/* Passenger age classification */
function ageFromDOB(iso) {
  if (!iso) return null;
  const dob = new Date(iso), now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}
function paxType(age) {
  if (age == null) return null;
  if (age < 2) return "infant";
  if (age < 12) return "child";
  return "adult";
}
/* Read a passenger's age directly from the Age field */
function paxAge(p) {
  if (!p || p.age === "" || p.age == null) return null;
  const n = Number(p.age);
  return isNaN(n) ? null : n;
}

/* Extra-baggage add-on pricing (USD) — cumulative for 0..3 extra checked bags */
const BAG_FEES_USD = [0, 45, 80, 120];
const HEAVY_BAG_FEE_USD = 60;
function baggageFeeUSD(p) {
  const n = Math.max(0, Math.min(3, Number(p && p.bags) || 0));
  return BAG_FEES_USD[n] + (p && p.heavyBag ? HEAVY_BAG_FEE_USD : 0);
}

/* Validation */
function isPassport(s) { return /^[A-Z0-9]{6,12}$/i.test(s || ""); }
function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || ""); }
function isFuture(iso) { return iso && new Date(iso) > new Date(todayISO()); }
function monthsUntil(iso) {
  if (!iso) return null;
  const t = new Date(iso), now = new Date();
  return (t.getFullYear() - now.getFullYear()) * 12 + (t.getMonth() - now.getMonth());
}

/* Make a deterministic synthetic flight result set for a given origin/dest/date/airline/cabin.
   Mirrors the shape an AviationStack/Amadeus response would normalize into. */
function generateFlights({ origin, dest, date, cabin, paxCount, selectedAirline, allowAny, nonce = 0, all = window.AIRLINES }) {
  if (!origin || !dest) return [];
  const distance = haversine(origin, dest);
  const baseDur = Math.max(60, Math.round(distance / 800 * 60 + 45)); // ~800 km/h
  const cabinMult = { economy: 1, premium: 1.6, business: 2.7, first: 4.4 }[cabin] || 1;

  function makeOne(airline, idx, isSelected) {
    const seed = `${airline.code}|${origin.iata}|${dest.iata}|${date}|${idx}|${nonce}`;
    const r = mulberry32(hashStr(seed));
    const depMin = Math.floor(r() * 18 * 60) + 5 * 60;       // 05:00 - 23:00
    const variance = Math.floor((r() - .5) * 90);
    const totalMin = baseDur + variance;
    const stops = r() < (distance > 6000 ? .55 : distance > 3500 ? .35 : .12) ? (r() < .8 ? 1 : 2) : 0;

    // Layover pick
    let layovers = [];
    if (stops > 0) {
      const candidates = window.AIRPORTS.filter(a =>
        a.iata !== origin.iata && a.iata !== dest.iata &&
        Math.abs(haversine(origin, a) - distance/(stops+1)*1.05) < 1500
      );
      const pool = candidates.length ? candidates : window.AIRPORTS.filter(a => a.iata !== origin.iata && a.iata !== dest.iata);
      for (let i = 0; i < stops; i++) {
        layovers.push(pool[Math.floor(r() * pool.length)]);
      }
    }

    const arrMin = depMin + totalMin + (dest.tz - origin.tz) * 60;
    const flightNo = `${airline.code}${100 + Math.floor(r()*899)}`;
    const baseFareUSD = Math.round((80 + distance * 0.06 + stops * -20) * cabinMult);
    const taxesUSD = Math.round(baseFareUSD * 0.18);
    const refundable = r() < .3;
    const baggage = cabin === "economy" ? "1 × 23 kg" : cabin === "premium" ? "2 × 23 kg" : "2 × 32 kg";
    const aircraft = ["Airbus A320","Airbus A321","Airbus A330","Airbus A350","Airbus A380","Boeing 737-800","Boeing 777-300ER","Boeing 787-9","Boeing 787-10"][Math.floor(r()*9)];

    return {
      id: seed,
      airline,
      flightNo,
      dep: { airport: origin, time: depMin },
      arr: { airport: dest, time: arrMin },
      durationMin: totalMin,
      stops,
      layovers,
      baggage,
      refundable,
      aircraft,
      cabin,
      baseFareUSD,
      taxesUSD,
      perPaxUSD: baseFareUSD + taxesUSD,
      date,
      isPrimary: isSelected
    };
  }

  // Pool of "competing" airlines (different region/random)
  const pool = all.filter(a => !selectedAirline || a.code !== selectedAirline.code);
  const r = mulberry32(hashStr(`${origin.iata}-${dest.iata}-${date}-${nonce}`));
  const shuffled = [...pool].sort(() => r() - .5);

  let results = [];
  if (selectedAirline) {
    // selected airline may have a "no match" probability for exotic routes
    const noMatch = r() < (distance > 11000 ? .25 : .05);
    if (!noMatch) {
      results.push(makeOne(selectedAirline, 0, true));
    }
  } else if (allowAny) {
    // any airline — produce a "primary" from the strongest match
    results.push(makeOne(shuffled[0], 0, true));
  }
  const count = 6;
  for (let i = 0; i < count; i++) {
    results.push(makeOne(shuffled[i % shuffled.length], i + 1, false));
  }
  return results;
}

/* QR + Barcode helpers — return data URLs */
async function qrDataURL(text) {
  // davidshimjs/qrcodejs renders into a DOM element (canvas + img). We use the canvas.
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-9999px;top:-9999px;";
  document.body.appendChild(host);
  // eslint-disable-next-line no-new
  new window.QRCode(host, {
    text: String(text),
    width: 240,
    height: 240,
    colorDark: "#0a1628",
    colorLight: "#ffffff",
    correctLevel: window.QRCode.CorrectLevel.M
  });
  // small tick to let it draw
  await new Promise(r => setTimeout(r, 30));
  const canvas = host.querySelector("canvas");
  let dataURL;
  if (canvas) {
    dataURL = canvas.toDataURL("image/png");
  } else {
    const img = host.querySelector("img");
    dataURL = img ? img.src : "";
  }
  host.remove();
  return dataURL;
}
function barcodeDataURL(text) {
  const canvas = document.createElement("canvas");
  window.JsBarcode(canvas, text, { format: "CODE128", displayValue: true, height: 50, fontSize: 11, margin: 0, background: "#ffffff" });
  return canvas.toDataURL("image/png");
}

/* Real-looking email domains for synthesized passengers / fallbacks */
const EMAIL_DOMAINS = [
  "gmail.com", "yahoo.com", "yahoo.co.uk", "outlook.com", "hotmail.com",
  "icloud.com", "proton.me", "live.com", "aol.com", "hotmail.co.uk",
  "yandex.com", "mail.com", "fastmail.com", "zoho.com", "gmx.com"
];
function pickEmailDomain(seed) {
  const r = mulberry32(hashStr(String(seed || Math.random())));
  return EMAIL_DOMAINS[Math.floor(r() * EMAIL_DOMAINS.length)];
}
function synthesizeEmail(first, last, seed) {
  const f = String(first || "traveler").toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = String(last || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const r = mulberry32(hashStr(`${seed}|${f}|${l}|email`));
  const style = Math.floor(r() * 4);
  const num = Math.floor(r() * 90) + 10;
  const local =
    style === 0 ? `${f}.${l}` :
    style === 1 ? `${f}${l}${num}` :
    style === 2 ? `${f[0] || "t"}${l}` :
                  `${f}_${l}`;
  return `${local.replace(/^\.|\.$/g, "") || "traveler"}@${pickEmailDomain(`${seed}|${f}|${l}`)}`;
}

Object.assign(window, { EMAIL_DOMAINS, pickEmailDomain, synthesizeEmail });

/* Hook: lock-in window size for responsive class names */
function useViewport() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const onR = () => setW(window.innerWidth);
    window.addEventListener("resize", onR); return () => window.removeEventListener("resize", onR);
  }, []);
  return w;
}

/* Hook: debounced value */
function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

Object.assign(window, {
  hashStr, mulberry32, haversine,
  fmtTime, fmtDur, fmtDate, todayISO, plusDaysISO,
  convert, fmtMoney, pricesForFlight, paxCountsFor, passengerTotalUSD, darken,
  bookingRef, ticketNumber, ticketNumberCompact, randomGate, randomSeat, randomTerminal,
  ageFromDOB, paxType, paxAge, baggageFeeUSD, BAG_FEES_USD, HEAVY_BAG_FEE_USD,
  isPassport, isEmail, isFuture, monthsUntil,
  generateFlights, qrDataURL, barcodeDataURL,
  useViewport, useDebounced
});
