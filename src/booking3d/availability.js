/* When the guest wants to come, which tables are free, and saved bookings. */
import { DATA } from "../data.js";
import { TABLES, zoneById } from "./layout.js";

export const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const KEY = "thewok.bookings3d";
const DAY_COUNT = 21;

const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
export const money = (v) => DATA.brand.currency + v.toLocaleString("en-IN");
export const dateLabel = (d) => `${DAYS_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Bookable slots for a date: inside opening hours, and for today at least 30 minutes away. */
export function slotsFor(date) {
  const h = DATA.hours[date.getDay()];
  if (!h) return [];
  const o = toMin(h[0]);
  let c = toMin(h[1]);
  if (c <= o) c += 1440;
  const now = new Date();
  const today = dayKey(date) === dayKey(now);
  const soon = now.getHours() * 60 + now.getMinutes() + 30;
  return DATA.slots.filter((s) => { const m = toMin(s); return m >= o && m <= c - 60 && (!today || m >= soon); });
}

export function bookableDays() {
  const out = [];
  const b = new Date();
  for (let i = 0; i < DAY_COUNT; i++) {
    const d = new Date(b.getFullYear(), b.getMonth(), b.getDate() + i);
    if (slotsFor(d).length) out.push(d);
  }
  return out;
}

/* ---------- the guest's choice (date, time, guests) ---------- */
const listeners = new Set();
export const when = (() => {
  const days = bookableDays();
  const d = days[0];
  const slots = slotsFor(d);
  return { date: d, time: slots.includes("18:30") ? "18:30" : slots[Math.min(slots.length - 1, Math.floor(slots.length / 2))], guests: 2 };
})();
export function setWhen(patch) {
  Object.assign(when, patch);
  const slots = slotsFor(when.date);
  if (!slots.includes(when.time)) when.time = slots.find((s) => toMin(s) >= toMin(when.time)) || slots[slots.length - 1];
  listeners.forEach((f) => f(when));
}
export const onWhen = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const whenLabel = () => `${dateLabel(when.date)} · ${when.time}`;

/* ---------- saved bookings ---------- */
export function loadBookings() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
export function saveBooking(b) {
  const all = loadBookings();
  all.push(b);
  localStorage.setItem(KEY, JSON.stringify(all));
}

/* ---------- availability ---------- */
/** Stable pseudo-random number in [0, 1) for a string. */
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/* How busy each zone usually is. Later in the evening is busier. */
const BUSY = { cabana: 0.15, deck: 0.35, terrace: 0.4, window: 0.3, dining: 0.38, lounge: 0.42, bar: 0.25 };

/** 'free' | 'booked' | 'small' for a table at the chosen date, time and party size. */
export function status(t, w = when) {
  const k = `${dayKey(w.date)} ${w.time}`;
  if (loadBookings().some((b) => b.table === t.n && b.date === dayKey(w.date) && b.time === w.time)) return "booked";
  const late = toMin(w.time) >= toMin("19:30") ? 0.12 : 0;
  if (hash(`${t.n}|${k}`) < BUSY[t.zone] + late) return "booked";
  if (w.guests > t.seats.length) return "small";
  return "free";
}
export const minSpend = (t) => zoneById[t.zone].price;

export function zoneCounts(w = when) {
  const out = {};
  for (const t of TABLES) {
    const z = (out[t.zone] ||= { free: 0, total: 0 });
    z.total++;
    if (status(t, w) === "free") z.free++;
  }
  return out;
}

export function makeRef() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "WOK-";
  for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

/** An .ics calendar file for a booking. Times are local ("floating"). */
export function icsFor(b) {
  const [y, m, d] = b.date.split("-").map(Number);
  const [hh, mm] = b.time.split(":").map(Number);
  const start = new Date(y, m - 1, d, hh, mm);
  const end = new Date(start.getTime() + 2 * 3600e3);
  const f = (x) => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}T${String(x.getHours()).padStart(2, "0")}${String(x.getMinutes()).padStart(2, "0")}00`;
  const esc = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const now = new Date();
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Wok//Table booking//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${b.ref}@thewok`,
    `DTSTAMP:${f(now)}`,
    `DTSTART:${f(start)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:${esc(`${DATA.brand.name} · ${b.zoneName}, table ${b.table}`)}`,
    `LOCATION:${esc(DATA.brand.address)}`,
    `DESCRIPTION:${esc(`Booking ${b.ref}\n${b.guests} guests · ${b.seatLabel}\nMinimum spend ${money(b.minSpend)}`)}`,
    "END:VEVENT", "END:VCALENDAR", ""
  ].join("\r\n");
}
