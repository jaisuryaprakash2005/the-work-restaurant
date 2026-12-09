import { useEffect, useMemo, useState } from "react";
import { DATA } from "../data.js";
import { img, money, toMin, DAYS, MONTHS, reducedMotion } from "../lib.js";

const PHOTOS = ["night-late", "dimsum-steam", "cocktail-yuzu-sunset", "combo-hotpot", "night-red-room"];
const DAY_COUNT = 14;

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Slots for a date: inside opening hours and, for today, at least 30 minutes from now. */
function slotsFor(date) {
  const h = DATA.hours[date.getDay()];
  if (!h) return [];
  const o = toMin(h[0]);
  let c = toMin(h[1]);
  if (c <= o) c += 1440;
  const now = new Date();
  const isToday = dayKey(date) === dayKey(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + 30;
  return DATA.slots.map((s) => {
    const m = toMin(s);
    return { time: s, ok: m >= o && m <= c - 60 && (!isToday || m >= nowMin) };
  });
}

export default function Booking({ order, onClearPreorder, seat, onOpen3d, toast }) {
  const days = useMemo(() => {
    const out = [];
    const base = new Date();
    for (let i = 0; i < DAY_COUNT; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      out.push({ d, closed: !DATA.hours[d.getDay()] || slotsFor(d).every((s) => !s.ok), i });
    }
    return out;
  }, []);
  const [dayIdx, setDayIdx] = useState(() => days.findIndex((x) => !x.closed));
  const [time, setTime] = useState(null);
  const [zone, setZone] = useState(null);
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [bad, setBad] = useState({});
  const [done, setDone] = useState(false);
  const [photo, setPhoto] = useState(0);

  useEffect(() => {
    if (reducedMotion()) return;
    const t = setInterval(() => setPhoto((p) => (p + 1) % PHOTOS.length), 4500);
    return () => clearInterval(t);
  }, []);

  // A seat picked in the 3D view fills the zone.
  useEffect(() => { if (seat) setZone(seat.zone); }, [seat]);

  // Any change after a request clears the stamp.
  useEffect(() => { setDone(false); }, [dayIdx, time, zone, guests]);

  const day = days[dayIdx]?.d;
  const slots = day ? slotsFor(day) : [];
  const zoneObj = DATA.zones.find((z) => z.id === zone);
  const ids = Object.keys(order);
  const preCount = ids.reduce((s, id) => s + order[id], 0);
  const preTotal = ids.reduce((s, id) => s + order[id] * DATA.dishes[id].price, 0);
  const seatLabel = zoneObj ? zoneObj.name + (seat && seat.zone === zone ? ` · T${seat.table}` : "") : "—";

  const submit = (e) => {
    e.preventDefault();
    const b = {};
    if (!time) b.time = true;
    if (!zone) b.zone = true;
    if (name.trim().length < 2) b.name = true;
    if (phone.replace(/\D/g, "").length < 8) b.phone = true;
    setBad(b);
    if (Object.keys(b).length) {
      setError(b.time ? "Pick a time for your table." : b.zone ? "Choose where you'd like to sit." : b.name ? "Tell us your name." : "Add a phone number we can call to confirm.");
      return;
    }
    setError("");
    setDone(true);
    toast(`Table requested for ${guests} on ${DAYS[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]} at ${time}. We'll call to confirm.`);
  };

  return (
    <section className="booking" id="book" data-section="book">
      <div className="book-card">
        <div className="bk-photo">
          {PHOTOS.map((p, i) => (
            <img key={p} className={"bk-slide" + (i === photo ? " on" : "")} src={img(p)} alt="" loading="lazy" />
          ))}
          <div className="bk-cover-title"><p className="eyebrow light"><span className="rule" />Reservations</p><h2>Book a table.</h2></div>
          <div className="bk-ticket" aria-live="polite">
            <p className="bk-t-head">The Wok · table request</p>
            <dl>
              <div><dt>Date</dt><dd>{day ? `${DAYS[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}` : "—"}</dd></div>
              <div><dt>Time</dt><dd>{time || "—"}</dd></div>
              <div><dt>Guests</dt><dd>{guests}</dd></div>
              <div><dt>Seat</dt><dd>{seatLabel}</dd></div>
            </dl>
            {preCount > 0 && <p className="bk-t-pre">Pre-order · {money(preTotal)} · {preCount} items</p>}
            <span className={"stamp" + (done ? " show" : "")}>Requested</span>
          </div>
        </div>

        <form className="bk-form" onSubmit={submit} noValidate>
          <div className="bk-title"><p className="eyebrow"><span className="rule" />Reservations</p><h2>Book a table.</h2></div>

          <fieldset>
            <legend>Date</legend>
            <div className="chip-row scroll">
              {days.map(({ d, closed, i }) => (
                <button type="button" key={i} disabled={closed} className={"dchip" + (i === dayIdx ? " on" : "")} aria-pressed={i === dayIdx}
                  onClick={() => { setDayIdx(i); setTime(null); }} title={closed ? "Closed" : undefined}>
                  <small>{i === 0 ? "Today" : DAYS[d.getDay()]}</small><b>{d.getDate()}</b><small>{MONTHS[d.getMonth()]}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Time</legend>
            <div className="chip-row" style={bad.time ? { outline: "2px dashed #d0342c", outlineOffset: 6, borderRadius: 8 } : undefined}>
              {slots.map((s) => (
                <button type="button" key={s.time} disabled={!s.ok} className={"tchip" + (time === s.time ? " on" : "")} aria-pressed={time === s.time}
                  onClick={() => setTime(s.time)}>{s.time}</button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Where would you like to sit?</legend>
            <div className="zones" style={bad.zone ? { outline: "2px dashed #d0342c", outlineOffset: 6, borderRadius: 14 } : undefined}>
              {DATA.zones.map((z) => (
                <button type="button" key={z.id} className={"zone" + (zone === z.id ? " on" : "")} aria-pressed={zone === z.id} onClick={() => setZone(z.id)}>
                  <img src={img(z.img)} alt="" loading="lazy" /><span>{z.name}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="bk-row">
            <fieldset>
              <legend>Guests</legend>
              <div className="stepper">
                <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label="Fewer guests">−</button>
                <output aria-live="polite">{guests}</output>
                <button type="button" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label="More guests">+</button>
              </div>
            </fieldset>
            <label className="field"><span>Name</span>
              <input className={bad.name ? "bad" : ""} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" />
            </label>
            <label className="field"><span>Phone</span>
              <input className={bad.phone ? "bad" : ""} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" />
            </label>
          </div>

          {preCount > 0 && (
            <p className="bk-pre">
              <b>Pre-order · {money(preTotal)}</b> · {ids.map((id) => `${order[id]}× ${DATA.dishes[id].name}`).join(", ")}.{" "}
              <a href="#build">Edit</a> · <a href="#book" onClick={(e) => { e.preventDefault(); onClearPreorder(); }}>Remove</a>
            </p>
          )}
          <p className="bk-error" role="alert">{error}</p>

          <div className="bk-actions">
            <button type="submit" className="btn-gold">Request my table <span className="arrow-dot red">→</span></button>
            <button type="button" className="btn-outline dark" onClick={onOpen3d}>Book in 3D view</button>
          </div>
        </form>
      </div>
    </section>
  );
}
