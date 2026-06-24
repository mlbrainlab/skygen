/* ===== Step 1 — Passenger management ===== */

function emptyPassenger() {
  return {
    id: Math.random().toString(36).slice(2, 9),
    first: "", last: "", middle: "", title: "",
    passport: "", passportExp: "",
    age: "",
    nationality: null,
    gender: "",
    phoneDial: "+966", phone: "", email: "",
    ff: "", meal: "standard", assist: [], seat: "window",
    bags: 0, heavyBag: false,
    showMore: false,
    collapsed: false
  };
}

function validatePassenger(p, lang) {
  const e = {};
  if (!p.first) e.first = T("err_required", lang);
  if (!p.last)  e.last  = T("err_required", lang);
  if (!p.gender) e.gender = T("err_required", lang);
  if (p.age === "" || p.age == null) e.age = T("err_required", lang);
  // Optional fields — only validate format when filled in
  if (p.passport && !isPassport(p.passport)) e.passport = T("err_passport", lang);
  if (p.passportExp && !isFuture(p.passportExp)) e.passportExp = T("err_future", lang);
  if (p.email && !isEmail(p.email)) e.email = T("err_email", lang);
  return e;
}

function PassengerCard({ p, idx, onChange, onRemove, lang, attemptedNext }) {
  const errs = attemptedNext ? validatePassenger(p, lang) : {};
  const age = paxAge(p);
  const type = paxType(age);
  const months = monthsUntil(p.passportExp);
  const expWarn = months != null && months >= 0 && months < 6;

  const set = (patch) => onChange({ ...p, ...patch });

  return (
    <div className="card pass-card">
      <div className="pass-head" role="button" aria-expanded={!p.collapsed} onClick={() => set({ collapsed: !p.collapsed })}>
        <div className="num">{idx + 1}</div>
        <div>
          <div className="title">
            {T("passenger", lang)} {idx + 1}
            {p.first || p.last ? ` — ${[p.title, p.first, p.last].filter(Boolean).join(" ")}` : ""}
          </div>
          <div className="sub" style={{ display: "flex", gap: 8, marginTop: 4 }}>
            {type && <span className={`badge ${type}`}>{T(type, lang)}</span>}
            {age != null && <span className="badge">{age} yrs</span>}
            {expWarn && <span className="badge warn">⚠ {T("err_short_passport", lang)}</span>}
          </div>
        </div>
        <div className="grow" />
        {idx !== 0 && (
          <button className="icon-btn ghost" onClick={(e) => { e.stopPropagation(); onRemove(); }}>
            <Icon name="trash" /> {T("btn_remove", lang)}
          </button>
        )}
        <div className="chev"><Icon name="chev" /></div>
      </div>

      <div className={`pass-body ${p.collapsed ? "collapsed" : ""}`}>
        <div className="grid cols-3">
          <Field label={T("p_first", lang)} value={p.first} onChange={v => set({ first: v })} error={errs.first} valid={!!p.first} />
          <Field label={T("p_last", lang)} value={p.last} onChange={v => set({ last: v })} error={errs.last} valid={!!p.last} />
          <SelectField
            label={T("p_gender", lang)}
            value={p.gender}
            onChange={v => set({ gender: v })}
            error={errs.gender}
            options={[
              { value: "male", label: T("male", lang) },
              { value: "female", label: T("female", lang) },
              { value: "unspecified", label: T("unspecified", lang) },
            ]}
          />
        </div>

        <div className="grid cols-3" style={{ marginTop: 12 }}>
          <Field label={T("p_passport", lang)} value={p.passport}
                 onChange={v => set({ passport: v.toUpperCase() })}
                 error={errs.passport} valid={isPassport(p.passport)} />
          <Field type="date" label={T("p_passport_exp", lang)} value={p.passportExp}
                 onChange={v => set({ passportExp: v })}
                 error={errs.passportExp} valid={!!p.passportExp && isFuture(p.passportExp)}
                 hint={expWarn ? T("err_short_passport", lang) : null} />
          <Field type="text" inputMode="numeric" maxLength={2} label={T("p_age", lang)} value={p.age}
                 onChange={v => set({ age: v.replace(/\D/g, "").slice(0, 2) })}
                 error={errs.age} valid={p.age !== "" && p.age != null} />
        </div>

        <div className="grid cols-2" style={{ marginTop: 12 }}>
          <Combo
            label={T("p_nationality", lang)}
            value={p.nationality}
            onChange={v => set({ nationality: v })}
            items={window.COUNTRIES}
            search={(c) => `${c.name} ${c.code} ${c.dial}`}
            render={(c, selected) => ({
              key: c.code,
              left: c.flag,
              title: c.name,
              sub: c.dial,
              text: `${c.flag} ${c.name}`
            })}
            error={errs.nationality}
          />
          <div />
        </div>

        <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button className="icon-btn ghost" onClick={() => set({ showMore: !p.showMore })}>
            <Icon name={p.showMore ? "chev" : "plus"} />
            {p.showMore ? T("btn_show_less", lang) : T("btn_show_more", lang)}
          </button>
        </div>

        {p.showMore && (
          <div style={{ marginTop: 14, borderTop: "1px solid var(--line-2)", paddingTop: 18 }}>
            <div className="grid cols-3">
              <SelectField label={T("p_title", lang)} value={p.title} onChange={v => set({ title: v })}
                options={[
                  { value: "Mr.", label: "Mr." },
                  { value: "Mrs.", label: "Mrs." },
                  { value: "Ms.", label: "Ms." },
                  { value: "Dr.", label: "Dr." },
                  { value: "Prof.", label: "Prof." },
                ]} />
              <Field label={T("p_middle", lang)} value={p.middle} onChange={v => set({ middle: v })} />
              <Field label={T("p_ff", lang)} value={p.ff} onChange={v => set({ ff: v })} />
            </div>

            <div className="grid cols-2" style={{ marginTop: 12 }}>
              <div className="dial">
                <DialPicker value={p.phoneDial} onChange={v => set({ phoneDial: v })} />
                <Field label={T("p_phone", lang)} value={p.phone} onChange={v => set({ phone: v })} />
              </div>
              <Field type="email" label={T("p_email", lang)} value={p.email} onChange={v => set({ email: v })}
                     error={errs.email} valid={p.email && isEmail(p.email)} />
            </div>

            <div className="grid cols-2" style={{ marginTop: 12 }}>
              <SelectField label={T("p_meal", lang)} value={p.meal} onChange={v => set({ meal: v })}
                options={[
                  { value: "standard", label: T("standard", lang) },
                  { value: "vegetarian", label: T("vegetarian", lang) },
                  { value: "vegan", label: T("vegan", lang) },
                  { value: "halal", label: T("halal", lang) },
                  { value: "kosher", label: T("kosher", lang) },
                  { value: "gf", label: T("gf", lang) },
                ]} />
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 6 }}>{T("p_assist", lang)}</div>
                <Chips
                  mode="multi"
                  value={p.assist}
                  onChange={v => set({ assist: v })}
                  options={[
                    { value: "none", label: T("none", lang) },
                    { value: "wheelchair", label: T("wheelchair", lang) },
                    { value: "visual", label: T("visual", lang) },
                    { value: "hearing", label: T("hearing", lang) },
                  ]}
                />
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 6 }}>{T("p_baggage", lang)}</div>
              <div className="grid cols-2">
                <SelectField label={T("p_baggage", lang)} value={String(p.bags || 0)} onChange={v => set({ bags: Number(v) })}
                  options={[
                    { value: "0", label: T("bag_none", lang) },
                    { value: "1", label: `${T("bag_one", lang)} · $${BAG_FEES_USD[1]}` },
                    { value: "2", label: `${T("bag_two", lang)} · $${BAG_FEES_USD[2]}` },
                    { value: "3", label: `${T("bag_three", lang)} · $${BAG_FEES_USD[3]}` },
                  ]} />
                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <Chips
                    mode="multi"
                    value={p.heavyBag ? ["heavy"] : []}
                    onChange={v => set({ heavyBag: v.includes("heavy") })}
                    options={[{ value: "heavy", label: `${T("bag_heavy", lang)} · $${HEAVY_BAG_FEE_USD}` }]}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 6 }}>{T("p_seat", lang)}</div>
              <SeatRow value={p.seat} onChange={v => set({ seat: v })} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* Sample data pools for the autofill demo button */
const SAMPLE_FIRST = ["Omar","Layla","Khalid","Sara","Ahmed","Noura","Yusuf","Maya","Ibrahim","Hana","Faisal","Reem","Tariq","Lina","Nasser","Dana","Bilal","Aisha","Karim","Salma"];
const SAMPLE_LAST  = ["Al-Saud","Al-Otaibi","Al-Ghamdi","Khan","Rahman","Hassan","Al-Mansoori","Al-Maktoum","Haddad","Nasrallah","Habib","Mahmoud","Sharif","Awad","Sayegh","Younis","Hijazi","Al-Faisal","Tahan","Doumani"];
const SAMPLE_NAT_CODES = ["SA","AE","JO","EG","SY","LB","QA","KW","BH","OM","TR","FR","GB","US","CA","IN","PK"];
const SAMPLE_MEALS = ["standard","vegetarian","vegan","halal","kosher","gf"];
const SAMPLE_SEATS = ["window","middle","aisle"];

function fillPassenger(idx, existing) {
  const r = mulberry32(hashStr(`autofill|${idx}|${existing.id}|${Date.now() % 1e6}`));
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const first = pick(SAMPLE_FIRST);
  const last  = pick(SAMPLE_LAST);
  // generate plausible passport number (2 letters + 7 digits)
  const letter = () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(r() * 24)];
  const passport = letter() + letter() + Array.from({length: 7}, () => Math.floor(r()*10)).join("");
  // Age — most adults; ~15% chance child, ~5% infant
  const ageRoll = r();
  const today = new Date();
  let ageVal;
  if (ageRoll < 0.05) {
    ageVal = Math.floor(r()*2);          // infant 0-1
  } else if (ageRoll < 0.20) {
    ageVal = 3 + Math.floor(r()*9);      // child 3-11
  } else {
    ageVal = 22 + Math.floor(r()*44);    // adult 22-65
  }
  const age = String(ageVal);
  // passport expiry — 1-9 years out
  const expDate = new Date(today.getFullYear() + 1 + Math.floor(r()*9), Math.floor(r()*12), Math.floor(r()*28)+1);
  const passportExp = expDate.toISOString().slice(0,10);

  const natCode = pick(SAMPLE_NAT_CODES);
  const nationality = window.COUNTRIES.find(c => c.code === natCode) || window.COUNTRIES[0];
  const gender = r() < 0.5 ? "male" : "female";
  const title = gender === "male" ? "Mr." : (r() < 0.6 ? "Ms." : "Mrs.");

  const phone = String(Math.floor(r() * 9e8 + 1e8));  const email = synthesizeEmail(first, last, `${first}-${last}-${Math.floor(r()*1e9)}`);
  const ffPrefix = ["SAUDIA","MILES","SKYWARDS","FFP","ELITE"][Math.floor(r()*5)];
  const ff = `${ffPrefix}-${Array.from({length: 8}, () => Math.floor(r()*10)).join("")}`;

  return {
    ...existing,
    first, last,
    middle: "",
    title,
    passport,
    passportExp,
    age,
    nationality,
    gender,
    phoneDial: nationality.dial,
    phone,
    email,
    ff,
    meal: pick(SAMPLE_MEALS),
    assist: [],
    bags: r() < 0.3 ? 1 + Math.floor(r() * 3) : 0,
    heavyBag: r() < 0.12,
    seat: pick(SAMPLE_SEATS),
    showMore: existing.showMore,
    collapsed: existing.collapsed,
  };
}

function StepPassengers({ state, dispatch, lang, onNext, attemptedNext }) {
  const passengers = state.passengers;

  const autofillAll = () => {
    passengers.forEach((p, i) => {
      dispatch({ type: "update_pax", id: p.id, data: fillPassenger(i, p) });
    });
  };

  return (
    <div className="step">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h2 className="section-title">{T("step_passengers", lang)}</h2>
          <p className="section-sub" style={{ marginBottom: 0 }}>
            {passengers.length} {passengers.length === 1 ? (lang==="ar"?"مسافر":"passenger") : (lang==="ar"?"مسافرون":"passengers")}
          </p>
        </div>
        <button className="icon-btn" onClick={autofillAll} title={lang === "ar" ? "تعبئة بيانات تجريبية" : "Fill with sample data"}>
          <Icon name="sparkles" />
          {lang === "ar" ? "ملء تلقائي" : "Autofill all"}
        </button>
      </div>

      {passengers.map((p, i) => (
        <PassengerCard
          key={p.id}
          p={p}
          idx={i}
          lang={lang}
          attemptedNext={attemptedNext}
          onChange={(np) => dispatch({ type: "update_pax", id: p.id, data: np })}
          onRemove={() => dispatch({ type: "remove_pax", id: p.id })}
        />
      ))}

      <button className="btn ghost" onClick={() => dispatch({ type: "add_pax" })}>
        <Icon name="plus" /> {T("btn_add_passenger", lang)}
      </button>

      <div className="step-foot">
        <div className="grow" />
        <button className="btn primary lg" onClick={onNext}>
          {T("btn_next", lang)} <Icon name="arrow-r" />
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { emptyPassenger, validatePassenger, StepPassengers });
