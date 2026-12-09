/* The Wok — walk-through 3D table booking. Entry point. */
import "./booking3d.css";
import * as THREE from "three";
import { setAniso, progress, allLoaded } from "./textures.js";
import { makeMaterials } from "./materials.js";
import { buildHall } from "./hall.js";
import { buildFurniture } from "./furniture.js";
import { buildOutdoor } from "./outdoor.js";
import { Moods, MOODS } from "./moods.js";
import { Post } from "./post.js";
import { Controls } from "./controls.js";
import { createUI } from "./ui.js";
import { HALL, TABLES, VIEWS, tableByN } from "./layout.js";
import { status } from "./availability.js";

const params = new URLSearchParams(location.search);
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
setAniso(renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 3000);
const maxPR = Math.min(devicePixelRatio || 1, 1.5);
let pr = maxPR;

const M = makeMaterials();
const hall = buildHall(M, scene);
const furn = buildFurniture(M, scene);
const out = buildOutdoor(M, scene);
const moods = new Moods(renderer, scene);
const post = new Post(renderer, scene, camera);
const controls = new Controls(camera);

/* invisible walls that stop hovering/clicking tables through solid walls */
const occluders = [];
{
  const { x0, x1, zSea, zFront, h, door } = HALL;
  const occ = new THREE.MeshBasicMaterial({ visible: false });
  const add = (w, hh, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), occ); m.position.set(x, y, z); m.updateMatrixWorld(); occluders.push(m); };
  const D = zFront - zSea, cz = (zFront + zSea) / 2, half = (x1 - x0) / 2;
  add(0.4, h, D, x0 - 0.2, h / 2, cz); add(0.4, h, D, x1 + 0.2, h / 2, cz);
  add(half - door, h, 0.4, -(door + (half - door) / 2), h / 2, zFront + 0.2);
  add(half - door, h, 0.4, door + (half - door) / 2, h / 2, zFront + 0.2);
  add(door * 2, h - 3.2, 0.4, 0, 3.2 + (h - 3.2) / 2, zFront + 0.2);
  add(x1 - x0 + 1, 0.4, D + 1, 0, h + 0.3, cz); // roof (removed in plan view below)
}
const roofOcc = occluders[occluders.length - 1];

/* floor marker under the cursor */
const marker = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ map: M.ringTex, transparent: true, depthWrite: false, opacity: 0.75, toneMapped: false }));
marker.rotation.x = -Math.PI / 2;
marker.visible = false;
scene.add(marker);

/* ---------- state ---------- */
let selected = null, hover = null, modalOpen = false, planOn = false;
const COLORS = { free: new THREE.Color(0xf2c46d), booked: new THREE.Color(0xe0705f), small: new THREE.Color(0x8d857c), selected: new THREE.Color(0x8fe3b5) };

function refreshRings() {
  for (const t of TABLES) {
    const st = status(t);
    const isSel = selected && selected.t === t;
    const isHover = hover && hover.t === t;
    t.ring.visible = !!(planOn || isSel || isHover);
    t.ring.material.color.copy(isSel ? COLORS.selected : COLORS[st]);
    t.ring.material.opacity = planOn ? (st === "free" ? 0.95 : 0.6) : isSel ? 0.8 : 0.65;
  }
}

/* ---------- sea sounds (generated, no files) ---------- */
const sound = {
  ctx: null, gain: null, on: false,
  start() {
    if (!this.ctx) {
      const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      const len = ctx.sampleRate * 6, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        let last = 0;
        for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
      }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
      const swell = ctx.createGain(); swell.gain.value = 0.55;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
      const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 0.4;
      lfo.connect(lfoAmt).connect(swell.gain);
      this.gain = ctx.createGain(); this.gain.gain.value = 0;
      src.connect(lp).connect(swell).connect(this.gain).connect(ctx.destination);
      src.start(); lfo.start();
    }
    this.ctx.resume();
    this.gain.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.6);
    this.on = true;
  },
  stop() { if (this.ctx) this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); this.on = false; }
};

/* ---------- the app, as the UI sees it ---------- */
const app = {
  async sit(t, s) {
    ui.hideTip(); ui.closePops();
    if (planOn) leavePlanUI();
    selected = { t, s };
    hover = null;
    ui.showBar(t, s);
    ui.intro(false);
    refreshRings();
    await controls.sit(t, s);
    hall.upper.visible = true; roofOcc.visible = true;
  },
  async standUp() {
    selected = null;
    ui.hideBar();
    refreshRings();
    await controls.standUp();
  },
  togglePlan(on = !planOn) {
    if (on === planOn) return;
    ui.closePops();
    if (on) {
      planOn = true;
      selected = null;
      ui.hideBar(); ui.hideTip(); ui.intro(false);
      hall.upper.visible = false;
      occluders.splice(occluders.indexOf(roofOcc), 1);
      ui.showPlan(true);
      refreshRings();
      controls.enterPlan();
    } else {
      leavePlanUI();
      controls.exitPlan().then(() => { hall.upper.visible = true; });
    }
  },
  async view(v) {
    ui.closePops();
    if (planOn) leavePlanUI();
    selected = null; ui.hideBar(); refreshRings();
    await controls.view(v);
    hall.upper.visible = true;
  },
  setMood(id) {
    if (!MOODS[id]) return;
    ui.showMood(id);
    moods.set(id, { materials: M, post }).catch(() => ui.toast("Could not load that sky. Check your connection."));
    const u = new URL(location.href); u.searchParams.set("mood", id); history.replaceState(null, "", u);
  },
  screenshot() {
    post.draw(performance.now() / 1000);
    canvas.toBlob((b) => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `the-wok-${moods.current}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      ui.toast("Picture saved");
    }, "image/png");
  },
  toggleSound() { sound.on ? sound.stop() : sound.start(); return sound.on; },
  skipIntro() { controls.skipIntro(); },
  modal(on) { modalOpen = on; controls.keys.clear(); },
  booked() { refreshRings(); ui.renderBar(); },
  refresh() { refreshRings(); }
};
function leavePlanUI() {
  planOn = false;
  if (!occluders.includes(roofOcc)) occluders.push(roofOcc);
  ui.showPlan(false);
  refreshRings();
}

const ui = createUI(app);
controls.onMode = (m) => {
  ui.intro(m === "intro");
  ui.hint(m === "walk");
  if (m !== "plan" && planOn) leavePlanUI();
};
moods.onChange = (id) => ui.showMood(id);

/* ---------- pointer: drag to look, hover, click ---------- */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null, mouse = null, hoverDirty = false;

function pick(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...furn.picks, ...occluders], false);
  const h = hits[0];
  if (h && h.object.userData.kind) {
    const { table: t, seat: s } = h.object.userData;
    if (s) return { t, s };
    // a table: the free seat nearest the camera
    const c = camera.position;
    const seat = [...t.seats].sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
    return { t, s: seat, table: true };
  }
  if (h) return { wall: true };
  const p = new THREE.Vector3();
  if (ray.ray.intersectPlane(ground, p) && p.distanceTo(camera.position) < 45) return { floor: p };
  return null;
}

canvas.addEventListener("pointerdown", (e) => {
  if (modalOpen) return;
  ui.closePops();
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), drag: false, id: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  mouse = { x: e.clientX, y: e.clientY };
  if (down && down.id === e.pointerId) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
    if (!down.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down.drag = true; canvas.classList.add("grab"); ui.hideTip(); }
    if (down.drag) controls.drag(dx, dy);
    down.lx = e.clientX; down.ly = e.clientY;
    return;
  }
  hoverDirty = true;
});
canvas.addEventListener("pointerup", (e) => {
  if (!down || down.id !== e.pointerId) return;
  const wasDrag = down.drag;
  down = null;
  canvas.classList.remove("grab");
  if (wasDrag || modalOpen) return;
  if (controls.mode === "intro") { controls.skipIntro(); return; }
  const p = pick(e.clientX, e.clientY);
  if (!p) return;
  if (p.t) app.sit(p.t, p.s);
  else if (p.floor && controls.mode === "walk") { controls.walkTo(p.floor); marker.position.set(p.floor.x, 0.03, p.floor.z); }
  else if (p.floor && controls.mode === "seated") app.standUp();
});
canvas.addEventListener("pointerleave", () => { mouse = null; hover = null; ui.hideTip(); marker.visible = false; refreshRings(); });
canvas.addEventListener("wheel", (e) => { e.preventDefault(); if (!modalOpen) controls.wheel(e.deltaY * (e.deltaMode === 1 ? 30 : 1)); }, { passive: false });

addEventListener("keydown", (e) => {
  if (modalOpen || e.target.closest?.("input, textarea, select")) return;
  if (e.key === "Escape") {
    ui.closePops();
    if (planOn) app.togglePlan(false);
    else if (selected) app.standUp();
    return;
  }
  const move = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"];
  if (!move.includes(e.code)) return;
  if (e.target.closest?.("button") && e.code.startsWith("Arrow") === false) { /* letters on a focused button still walk */ }
  if (controls.mode === "seated" && !e.code.startsWith("Shift")) { app.standUp(); }
  if (e.code.startsWith("Arrow")) e.preventDefault();
  controls.keys.add(e.code);
});
addEventListener("keyup", (e) => controls.keys.delete(e.code));
addEventListener("blur", () => controls.keys.clear());

function updateHover() {
  hoverDirty = false;
  if (!mouse || down || modalOpen || controls.tween) return;
  const p = pick(mouse.x, mouse.y);
  const prev = hover;
  hover = p && p.t ? p : null;
  canvas.classList.toggle("point", !!hover);
  if (hover) { ui.showTip(mouse.x, mouse.y, hover.t, hover.table ? null : hover.s); marker.visible = false; }
  else {
    ui.hideTip();
    const floor = p && p.floor && controls.mode === "walk";
    marker.visible = !!floor;
    if (floor) marker.position.set(p.floor.x, 0.03, p.floor.z);
  }
  if ((prev && prev.t) !== (hover && hover.t)) refreshRings();
}

/* ---------- size and render loop ---------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  post.setSize(w, h, pr);
  camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 74 : 60;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

const v3 = new THREE.Vector3();
const project = (x, y, z) => {
  v3.set(x, y, z).project(camera);
  return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, visible: v3.z < 1 && Math.abs(v3.x) < 1.2 && Math.abs(v3.y) < 1.2 };
};

let last = performance.now(), slow = 0, fast = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  controls.update(dt);
  moods.follow(camera);
  const time = now / 1000;
  for (const m of out.animated) m.userData.time.value = time;
  for (const tv of hall.tvs) {
    tv.tex.repeat.set(0.84, 0.84);
    tv.tex.offset.set(0.08 + Math.sin(time * 0.07 + tv.phase) * 0.07, 0.08 + Math.cos(time * 0.05 + tv.phase) * 0.06);
  }
  if (hoverDirty) updateHover();
  post.draw(time);
  if (planOn) ui.placeLabels(project);
  // keep it smooth: lower the resolution a little on slow machines
  if (dt > 1 / 36) { slow++; fast = 0; } else if (dt < 1 / 55) { fast++; slow = 0; }
  if (slow > 45 && pr > 0.75) { pr = Math.max(0.75, pr - 0.15); resize(); slow = 0; }
  if (fast > 240 && pr < maxPR) { pr = Math.min(maxPR, pr + 0.1); resize(); fast = 0; }
  requestAnimationFrame(frame);
}

/* ---------- boot ---------- */
async function boot() {
  const first = MOODS[params.get("mood")] ? params.get("mood") : "sunset";
  progress((k) => ui.progress(k * 0.85));
  await Promise.all([allLoaded(), moods.load(first)]);
  ui.progress(0.92);
  await moods.set(first, { instant: true, materials: M, post });
  ui.showMood(first);
  refreshRings();
  controls.update(0);
  moods.follow(camera);
  try { await renderer.compileAsync(scene, camera); } catch { /* older drivers: compile on first frame */ }
  ui.progress(1);
  post.draw(0);
  requestAnimationFrame((t) => { last = t; ui.loaded(); requestAnimationFrame(frame); });

  // deep links (also used for checks): ?skip=1 ?view=bar ?seat=25 ?seat=25.2 ?plan=1
  const seatP = params.get("seat"), viewP = params.get("view");
  if (params.get("skip") || seatP || viewP || params.get("plan")) controls.skipIntro();
  if (viewP) { const v = VIEWS.find((x) => x.id === viewP); if (v) app.view(v); }
  if (seatP) {
    const [n, i] = seatP.split(".").map(Number);
    const t = tableByN[n];
    if (t) app.sit(t, t.seats[Math.max(0, Math.min(t.seats.length - 1, (i || 1) - 1))]);
  }
  if (params.get("plan")) app.togglePlan(true);
  // fetch the other skies quietly
  setTimeout(async () => { for (const id of Object.keys(MOODS)) if (id !== first) { try { await moods.load(id); } catch {} } }, 2500);
}
boot();

window.app = { ...app, controls, moods, post, scene, renderer, camera, tables: TABLES, seat: (n, i = 1) => app.sit(tableByN[n], tableByN[n].seats[i - 1]), plan: () => app.togglePlan(true) };
