/* DOM side of the 3D booking: top bar, tooltip, seat bar, floor plan list,
   date/time/guests popover, reservation ticket and confirmation. */
import { DATA } from "../data.js";
import { TABLES, ZONES, VIEWS, zoneById } from "./layout.js";
import {
  when, setWhen, onWhen, whenLabel, bookableDays, slotsFor, dateLabel, dayKey, DAYS_SHORT, MONTHS,
  status, minSpend, zoneCounts, money, makeRef, saveBooking, icsFor
} from "./availability.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const LOGO = `<span class="the">THE</span><span class="word">W<svg class="o" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="6"/><path d="M20 6c2 4 7 7 7 13a7 7 0 0 1-14 0c0-3 1.6-4.6 3-6 0 2.4 1.4 4 3 4 0-4.2-1.6-7 1-11z" fill="#ff7a1a" stroke="none"/><path d="M20 14c1 2 3 3.4 3 6a3 3 0 0 1-6 0c0-1.4.8-2.2 1.4-3 .2 1 .8 1.8 1.6 1.8 0-1.8-.6-3 0-4.8z" fill="#ffd23f" stroke="none"/><path d="M30 10 38 2" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>K</span>`;
const STATUS_TEXT = { free: "Available", booked: "Booked", small: "Too small" };
const OCCASIONS = ["None", "Birthday", "Anniversary", "Date night", "Business", "Proposal"];

export function createUI(app) {
  document.querySelectorAll("[data-logo]").forEach((el) => (el.innerHTML = LOGO));
  const touch = matchMedia("(pointer: coarse)").matches;

  /* ---------- toast ---------- */
  let toastT;
  const toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 3200);
  };

  /* ---------- hint ---------- */
  const hint = $("#hint");
  hint.innerHTML = touch
    ? "Drag to look · tap the floor to walk · tap a chair to sit"
    : `<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk · <kbd>←</kbd><kbd>→</kbd> turn · <kbd>Shift</kbd> run<br>Drag to look · click the floor to walk · click a chair to sit`;

  /* ---------- moods ---------- */
  const moodBtns = [...document.querySelectorAll("[data-mood]")];
  moodBtns.forEach((b) => b.addEventListener("click", () => app.setMood(b.dataset.mood)));
  const showMood = (id) => moodBtns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mood === id)));

  /* ---------- when (date · time · guests) ---------- */
  const whenBtn = $("#whenBtn"), pop = $("#whenPop");
  const draft = { ...when };
  const renderWhenLabel = () => ($("#whenLabel").textContent = `${dateLabel(when.date)} · ${when.time} · ${when.guests} guest${when.guests > 1 ? "s" : ""}`);
  const renderPop = () => {
    $("#days").innerHTML = bookableDays().map((d) =>
      `<button data-day="${dayKey(d)}" class="${dayKey(d) === dayKey(draft.date) ? "on" : ""}"><span>${DAYS_SHORT[d.getDay()]}</span><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]}</span></button>`).join("");
    const slots = slotsFor(draft.date);
    if (!slots.includes(draft.time)) draft.time = slots[0];
    $("#times").innerHTML = slots.map((s) => `<button data-time="${s}" class="${s === draft.time ? "on" : ""}">${s}</button>`).join("");
    $("#gCount").textContent = draft.guests;
  };
  const openPop = (open) => {
    pop.hidden = !open;
    whenBtn.setAttribute("aria-expanded", String(open));
    if (open) { Object.assign(draft, when); renderPop(); pop.querySelector(".days .on")?.scrollIntoView({ inline: "center", block: "nearest" }); }
  };
  whenBtn.addEventListener("click", () => openPop(pop.hidden));
  $("#days").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]"); if (!b) return;
    draft.date = bookableDays().find((d) => dayKey(d) === b.dataset.day);
    renderPop();
  });
  $("#times").addEventListener("click", (e) => { const b = e.target.closest("[data-time]"); if (b) { draft.time = b.dataset.time; renderPop(); } });
  $("#gMinus").addEventListener("click", () => { draft.guests = Math.max(1, draft.guests - 1); renderPop(); });
  $("#gPlus").addEventListener("click", () => { draft.guests = Math.min(10, draft.guests + 1); renderPop(); });
  $("#whenDone").addEventListener("click", () => {
    openPop(false);
    setWhen({ date: draft.date, time: draft.time, guests: draft.guests });
    const c = zoneCounts();
    const free = Object.values(c).reduce((s, z) => s + z.free, 0);
    toast(`${free} tables free · ${whenLabel()}`);
  });

  /* ---------- views menu ---------- */
  const viewsBtn = $("#viewsBtn"), menu = $("#viewsMenu");
  menu.innerHTML = VIEWS.map((v, i) => `<button role="menuitem" data-view="${i}">${v.name}</button>`).join("");
  const openMenu = (open) => { menu.hidden = !open; viewsBtn.setAttribute("aria-expanded", String(open)); };
  viewsBtn.addEventListener("click", () => openMenu(menu.hidden));
  menu.addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) { openMenu(false); app.view(VIEWS[+b.dataset.view]); } });
  document.addEventListener("pointerdown", (e) => {
    if (!menu.hidden && !e.target.closest(".menu-wrap")) openMenu(false);
    if (!pop.hidden && !e.target.closest("#whenPop, #whenBtn")) openPop(false);
  });

  $("#planBtn").addEventListener("click", () => app.togglePlan());
  $("#planBack").addEventListener("click", () => app.togglePlan(false));
  $("#shotBtn").addEventListener("click", () => app.screenshot());
  $("#soundBtn").addEventListener("click", (e) => {
    const on = app.toggleSound();
    e.currentTarget.setAttribute("aria-pressed", String(on));
  });
  $("#skipIntro").addEventListener("click", () => app.skipIntro());

  /* ---------- tooltip ---------- */
  const tip = $("#tip");
  const showTip = (x, y, t, s) => {
    const st = status(t);
    const z = zoneById[t.zone];
    const title = s ? `Table ${t.n} <small style="font-size:15px;color:var(--muted)">· ${esc(s.label)}</small>` : `Table ${t.n}`;
    const foot = st === "free" ? (touch ? "Tap to sit here" : "Click to sit here") : st === "booked" ? "Taken at this time" : `Seats ${t.seats.length} only`;
    tip.innerHTML = `<div class="tip-head"><p class="eyebrow">${z.name}</p><span class="badge ${st}">${STATUS_TEXT[st]}</span></div>
      <h3>${title}</h3><p>${t.seats.length} seats · from ${money(minSpend(t))}</p><p class="tip-foot">${foot}</p>`;
    tip.hidden = false;
    const w = 230, h = tip.offsetHeight;
    tip.style.transform = `translate(${Math.min(innerWidth - w - 10, x + 18)}px, ${Math.min(innerHeight - h - 10, Math.max(10, y - h - 12))}px)`;
  };
  const hideTip = () => (tip.hidden = true);

  /* ---------- seat bar ---------- */
  const bar = $("#seatbar");
  let cur = null;
  const renderBar = () => {
    if (!cur) return;
    const { t, s } = cur;
    const st = status(t);
    const z = zoneById[t.zone];
    $("#sbZone").textContent = z.name;
    $("#sbTitle").innerHTML = `Table ${t.n} <small>· ${esc(s.label)}</small>`;
    const pills = [`<span>${t.seats.length} seats</span>`, `<span>${whenLabel()}</span>`];
    if (st === "booked") pills.push(`<span class="warn">Booked at this time</span>`);
    else if (st === "small") pills.push(`<span class="warn">Seats ${t.seats.length} only</span>`);
    else pills.push(`<span class="note">${esc(z.desc)}</span>`);
    $("#sbPills").innerHTML = pills.join("");
    $("#sbSpend").textContent = money(minSpend(t));
    const rb = $("#reserveBtn");
    rb.disabled = st !== "free";
    rb.textContent = st === "free" ? "Reserve this seat →" : "Unavailable";
  };
  const showBar = (t, s) => { cur = { t, s }; bar.hidden = false; renderBar(); };
  const hideBar = () => { cur = null; bar.hidden = true; };
  $("#standBtn").addEventListener("click", () => app.standUp());
  $("#reserveBtn").addEventListener("click", () => cur && openSheet(cur.t, cur.s));
  const step = (d) => {
    if (!cur) return;
    const i = TABLES.indexOf(cur.t);
    const t = TABLES[(i + d + TABLES.length) % TABLES.length];
    app.sit(t, t.seats[0]);
  };
  $("#prevT").addEventListener("click", () => step(-1));
  $("#nextT").addEventListener("click", () => step(1));

  /* ---------- floor plan panel and zone labels ---------- */
  const planEl = $("#plan"), labels = $("#labels");
  const renderPlan = () => {
    const c = zoneCounts();
    $("#planSub").textContent = `${dateLabel(when.date)} · ${when.time} · ${when.guests} guest${when.guests > 1 ? "s" : ""}`;
    $("#zoneList").innerHTML = ZONES.map((z) => {
      const k = c[z.id];
      return `<li><button data-zone="${z.id}" class="${k.free ? "" : "full"}"><i class="sw" style="background:${z.color}"></i>
        <span><b>${z.name}</b><small>${k.free ? `${k.free} of ${k.total} free` : "Fully booked"}</small></span><span class="price">${money(z.price)}</span></button></li>`;
    }).join("");
    labels.innerHTML = ZONES.map((z) => `<button class="zlabel ${c[z.id].free ? "" : "full"}" data-zone="${z.id}"><i></i>${z.name}<em>from ${money(z.price)}</em></button>`).join("");
  };
  const pickZone = (e) => {
    const b = e.target.closest("[data-zone]"); if (!b) return;
    const t = TABLES.find((x) => x.zone === b.dataset.zone && status(x) === "free");
    if (t) app.sit(t, t.seats[0]);
    else toast(`${zoneById[b.dataset.zone].name} is full at ${when.time}. Try another time.`);
  };
  $("#zoneList").addEventListener("click", pickZone);
  labels.addEventListener("click", pickZone);
  const showPlan = (on) => {
    planEl.hidden = !on; labels.hidden = !on; $("#planHint").hidden = !on;
    $("#planBtn").classList.toggle("on", on);
    $("#planLabel").textContent = on ? "Back to walking" : "Floor plan";
    if (on) renderPlan();
  };
  const placeLabels = (project) => {
    if (labels.hidden) return;
    for (const el of labels.children) {
      const z = zoneById[el.dataset.zone];
      const p = project(z.anchor[0], z.id === "bar" ? 1.3 : 0.9, z.anchor[1]);
      el.style.visibility = p.visible ? "visible" : "hidden";
      el.style.transform = `translate(${p.x - el.offsetWidth / 2}px, ${p.y - el.offsetHeight / 2}px)`;
    }
  };

  /* ---------- reservation sheet ---------- */
  const sheet = $("#sheet");
  let lastFocus = null;
  const closeSheet = () => { sheet.hidden = true; sheet.innerHTML = ""; app.modal(false); lastFocus?.focus?.(); };
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });
  const field = (label, inner, cls = "") => `<label class="field ${cls}"><span>${label}</span>${inner}</label>`;

  function openSheet(t, s) {
    lastFocus = document.activeElement;
    const z = zoneById[t.zone];
    const days = bookableDays();
    const maxG = Math.min(10, t.seats.length);
    const st = { date: when.date, time: when.time, guests: Math.min(when.guests, maxG), occasion: "None" };
    const timeOpts = () => slotsFor(st.date).map((x) => `<option ${x === st.time ? "selected" : ""}>${x}</option>`).join("");
    sheet.innerHTML = `
      <div class="ticket" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
        <span class="notch t"></span><span class="notch b"></span><span class="perf"></span>
        <div class="stub">
          <span class="logo3d">${LOGO}</span>
          <p class="eyebrow">Your table</p>
          <h3>${z.name}</h3>
          <p class="desc">${esc(z.desc)}</p>
          <div class="nums">
            <div><p class="eyebrow">Table</p><b>${String(t.n).padStart(2, "0")}</b></div>
            <div><p class="eyebrow">Seat</p><b>${String(s.i + 1).padStart(2, "0")}</b></div>
            <div><p class="eyebrow">Seats</p><b>${String(t.seats.length).padStart(2, "0")}</b></div>
          </div>
          <p class="eyebrow">Minimum spend</p>
          <p class="spend">${money(minSpend(t))}</p>
          <p class="fine">Redeemable against food &amp; drinks on the night. Free changes up to 24 hours before.</p>
        </div>
        <form class="form" novalidate>
          <button type="button" class="x" aria-label="Close" data-close><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
          <p class="eyebrow">Reservation</p>
          <h2 id="sheetTitle">Confirm your table</h2>
          <div class="row3">
            ${field("Date", `<select name="date">${days.map((d) => `<option value="${dayKey(d)}" ${dayKey(d) === dayKey(st.date) ? "selected" : ""}>${dateLabel(d)}</option>`).join("")}</select>`)}
            ${field("Time", `<select name="time">${timeOpts()}</select>`)}
            ${field("Guests", `<select name="guests">${Array.from({ length: maxG }, (_, i) => `<option value="${i + 1}" ${i + 1 === st.guests ? "selected" : ""}>${i + 1} guest${i ? "s" : ""}</option>`).join("")}</select>`)}
          </div>
          <div class="row2">
            ${field("", `<input name="name" autocomplete="name" placeholder="Full name" maxlength="60">`, "plain")}
            ${field("", `<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="Phone" maxlength="20">`, "plain")}
          </div>
          <p class="eyebrow">Occasion</p>
          <div class="chips">${OCCASIONS.map((o) => `<button type="button" data-occ="${o}" aria-pressed="${o === "None"}">${o}</button>`).join("")}</div>
          ${field("", `<textarea name="note" rows="1" maxlength="160" placeholder="Special requests (optional)"></textarea>`, "plain")}
          <p class="err" aria-live="polite"></p>
          <div class="form-foot">
            <button type="button" class="btn-dark" data-close>Back</button>
            <button type="submit" class="btn-gold">Confirm reservation</button>
          </div>
        </form>
      </div>`;
    sheet.hidden = false;
    app.modal(true);
    const f = sheet.querySelector("form");
    const err = sheet.querySelector(".err");
    setTimeout(() => f.name.focus(), 60);
    sheet.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeSheet));
    f.date.addEventListener("change", () => {
      st.date = days.find((d) => dayKey(d) === f.date.value);
      const slots = slotsFor(st.date);
      if (!slots.includes(st.time)) st.time = slots[0];
      f.time.innerHTML = timeOpts();
    });
    f.time.addEventListener("change", () => (st.time = f.time.value));
    f.guests.addEventListener("change", () => (st.guests = +f.guests.value));
    sheet.querySelector(".chips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-occ]"); if (!b) return;
      st.occasion = b.dataset.occ;
      sheet.querySelectorAll("[data-occ]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    });
    sheet.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSheet();
      if (e.key === "Tab") {
        const els = [...sheet.querySelectorAll("button, input, select, textarea")].filter((x) => !x.disabled);
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = f.name.value.trim(), phone = f.phone.value.trim();
      f.name.parentElement.classList.toggle("bad", name.length < 2);
      f.phone.parentElement.classList.toggle("bad", phone.replace(/\D/g, "").length < 8);
      if (name.length < 2) { err.textContent = "Please add the name for the booking."; f.name.focus(); return; }
      if (phone.replace(/\D/g, "").length < 8) { err.textContent = "Please add a phone number we can call to confirm."; f.phone.focus(); return; }
      const w = { date: st.date, time: st.time, guests: st.guests };
      const avail = status(t, w);
      if (avail !== "free") { err.textContent = avail === "booked" ? `Table ${t.n} is taken at ${st.time} on ${dateLabel(st.date)}. Try another time.` : `Table ${t.n} seats ${t.seats.length}.`; return; }
      const b = {
        ref: makeRef(), table: t.n, seat: s.i + 1, seatLabel: s.label, zone: t.zone, zoneName: z.name,
        date: dayKey(st.date), time: st.time, guests: st.guests, name, phone, occasion: st.occasion,
        note: f.note.value.trim(), minSpend: minSpend(t), created: new Date().toISOString()
      };
      saveBooking(b);
      setWhen(w);
      showDone(b, st.date);
    });
  }

  function showDone(b, date) {
    sheet.innerHTML = `
      <div class="done" role="dialog" aria-modal="true" aria-labelledby="doneTitle">
        <svg class="tick" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><path d="M25 41l10 10 21-22" fill="none"/></svg>
        <p class="eyebrow">Reservation confirmed</p>
        <h2 id="doneTitle">See you on ${DAYS_SHORT[date.getDay()]}${b.name ? ", " + esc(b.name.split(" ")[0]) : ""}</h2>
        <span class="ref">${b.ref}</span>
        <dl>
          <dt>Where</dt><dd>${esc(b.zoneName)} · table ${b.table}, ${esc(b.seatLabel.toLowerCase())}</dd>
          <dt>When</dt><dd>${dateLabel(date)} · ${b.time}</dd>
          <dt>Guests</dt><dd>${b.guests}</dd>
          ${b.occasion !== "None" ? `<dt>Occasion</dt><dd>${esc(b.occasion)}</dd>` : ""}
          <dt>Minimum spend</dt><dd>${money(b.minSpend)}</dd>
        </dl>
        <div class="btns">
          <button class="btn-gold" data-ics>Add to calendar</button>
          <button class="btn-dark" data-close>Keep exploring</button>
          <a class="btn-dark" href="./">Back to the website</a>
        </div>
      </div>`;
    sheet.querySelector("[data-ics]").addEventListener("click", () => {
      const blob = new Blob([icsFor(b)], { type: "text/calendar" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `the-wok-${b.ref}.ics`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    sheet.querySelector("[data-close]").addEventListener("click", closeSheet);
    sheet.querySelector("[data-close]").focus();
    app.booked(b);
  }

  onWhen(() => { renderWhenLabel(); renderBar(); if (!planEl.hidden) renderPlan(); app.refresh(); });
  renderWhenLabel();

  return {
    toast, showMood, showTip, hideTip, showBar, hideBar, renderBar, showPlan, renderPlan, placeLabels,
    openSheet, closeSheet, sheetOpen: () => !sheet.hidden, closePops: () => { openMenu(false); openPop(false); },
    intro: (on) => $("#intro").classList.toggle("gone", !on),
    hint: (on) => (hint.hidden = !on),
    loaded: () => $("#loader").classList.add("gone"),
    progress: (k) => ($("#loadBar").style.width = Math.round(k * 100) + "%")
  };
}
export { DATA };
