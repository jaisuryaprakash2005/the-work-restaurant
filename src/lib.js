import { useEffect, useRef, useState } from "react";

// BASE_URL is "/" in dev and "./" in the build, so the site works under any path (e.g. GitHub Pages)
export const img = (name) => `${import.meta.env.BASE_URL}assets/img/${name}.webp`;
export const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const pad = (n) => String(n).padStart(2, "0");
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** "23:30" -> minutes after midnight. */
export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Is the restaurant open at `now`? Handles closing after midnight. */
export function openStatus(hours, now = new Date()) {
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = hours[day];
  if (today) {
    const o = toMin(today[0]);
    let c = toMin(today[1]);
    if (c <= o) c += 1440;
    if (mins >= o && mins < c) return { open: true, label: `Open now · until ${today[1]}` };
  }
  const prev = hours[(day + 6) % 7]; // yesterday's late close
  if (prev) {
    const o = toMin(prev[0]);
    const c = toMin(prev[1]);
    if (c <= o && mins < c) return { open: true, label: `Open now · until ${prev[1]}` };
  }
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7;
    const h = hours[d];
    if (!h) continue;
    if (i === 0 && mins >= toMin(h[0])) continue;
    return { open: false, label: `Closed · opens ${i === 0 ? "today" : i === 1 ? "tomorrow" : DAYS[d]} ${h[0]}` };
  }
  return { open: false, label: "Closed" };
}

export function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** True while the element is within `margin` of the viewport. */
export function useInView(ref, margin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/** Runs `tick(dt, time)` every animation frame while `active`. */
export function useFrame(tick, active) {
  const tickRef = useRef(tick);
  tickRef.current = tick;
  useEffect(() => {
    if (!active) return;
    let raf, last = performance.now();
    const loop = (t) => {
      const dt = Math.min(64, t - last);
      last = t;
      tickRef.current(dt, t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

/** Absolute page offset of an element (measured once, re-measured on resize). */
export function pageTop(el) {
  return el.getBoundingClientRect().top + window.scrollY;
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
}
