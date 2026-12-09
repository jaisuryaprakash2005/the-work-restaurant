/* Textures: photographed CC0 maps (Poly Haven) + small canvas-drawn patterns. */
import * as THREE from "three";

const BASE = `${import.meta.env.BASE_URL}booking3d/`;
let maxAniso = 8;
export const setAniso = (a) => (maxAniso = Math.min(8, a));

/* ---------- loading with progress ---------- */
const loader = new THREE.TextureLoader();
const pending = [];
let done = 0;
let onProgress = () => {};
export const progress = (f) => (onProgress = f);

export function tex(path, { srgb = true, repeat = 1 } = {}) {
  const t = new THREE.Texture();
  const p = new Promise((res) => {
    loader.load(BASE + path, (img) => {
      t.image = img.image;
      t.needsUpdate = true;
      done++; onProgress(done / pending.length);
      res(t);
    }, undefined, () => { done++; onProgress(done / pending.length); res(t); });
  });
  pending.push(p);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAniso;
  t.repeat.set(repeat, repeat);
  return t;
}
export const allLoaded = () => Promise.all(pending);

/** A full PBR set for a downloaded material: `tile` = metres covered by one repeat. */
export function pbr(name, { rough = false, tile = 1 } = {}) {
  const r = 1 / tile;
  const set = {
    map: tex(`tex/${name}_diff.webp`, { repeat: r }),
    normalMap: tex(`tex/${name}_nor.webp`, { srgb: false, repeat: r })
  };
  if (rough) set.roughnessMap = tex(`tex/${name}_rough.webp`, { srgb: false, repeat: r });
  return set;
}

/* ---------- canvas helpers ---------- */
function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}
function canvasTex(c, { srgb = true, repeat = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = maxAniso;
  return t;
}
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967296;
}

/** Carved walnut lattice (jali): rows of diamonds and small stars, alpha-cut. */
export function jaliTexture() {
  const [c, g] = canvas(512, 1024);
  g.fillStyle = "#5a3820";
  g.fillRect(0, 0, 512, 1024);
  // grain
  const r = rng(7);
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(${30 + r() * 40},${18 + r() * 20},${8},${0.15 + r() * 0.2})`;
    g.beginPath(); const x = r() * 512; g.moveTo(x, 0); g.bezierCurveTo(x + 20, 300, x - 20, 700, x + 6, 1024); g.stroke();
  }
  g.globalCompositeOperation = "destination-out";
  const cols = 6, cw = 512 / cols, ch = cw;
  for (let y = 0; y < 1024 / ch; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = (x + 0.5) * cw, cy = (y + 0.5) * ch;
      g.beginPath();
      g.moveTo(cx, cy - ch * 0.36); g.lineTo(cx + cw * 0.36, cy); g.lineTo(cx, cy + ch * 0.36); g.lineTo(cx - cw * 0.36, cy); g.closePath();
      g.fill();
      // small star holes on the grid corners
      g.beginPath(); g.arc(x * cw, y * ch, cw * 0.07, 0, Math.PI * 2); g.fill();
    }
  }
  return canvasTex(c);
}

/** Woven cane (chair backs): an open octagonal weave with alpha holes. */
export function caneTexture() {
  const [c, g] = canvas(256, 256);
  g.clearRect(0, 0, 256, 256);
  g.lineCap = "round";
  const strand = (x0, y0, x1, y1, w) => {
    g.strokeStyle = "#cfa86a"; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = "rgba(120,80,35,.35)"; g.lineWidth = w * 0.35; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  };
  const step = 32;
  for (let i = -256; i <= 512; i += step) {
    strand(i, 0, i, 256, 5);
    strand(0, i, 256, i, 5);
    strand(i, 0, i + 256, 256, 4);
    strand(i, 256, i + 256, 0, 4);
  }
  return canvasTex(c);
}

/** Basket weave for the woven pendant shades: dense, with small gaps. */
export function weaveTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, 256, 256);
  const r = rng(3);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      const over = ((x + y) / 16) % 2 === 0;
      const l = 150 + r() * 50;
      g.fillStyle = `rgb(${l + 40},${l - 10},${l - 80})`;
      if (over) g.fillRect(x + 1, y + 3, 14, 10); else g.fillRect(x + 3, y + 1, 10, 14);
    }
  }
  return canvasTex(c);
}

/** Reed slats for the ceiling panels (no alpha). */
export function slatTexture(base = [92, 58, 34]) {
  const [c, g] = canvas(512, 64);
  const r = rng(11);
  for (let x = 0; x < 512; x += 8) {
    const k = 0.75 + r() * 0.45;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`;
    g.fillRect(x, 0, 7, 64);
    g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(x + 7, 0, 1, 64);
  }
  return canvasTex(c);
}

/** Vertical rattan stripes for tub chairs. */
export function rattanTexture() {
  const [c, g] = canvas(256, 128);
  const r = rng(5);
  for (let x = 0; x < 256; x += 6) {
    const l = 170 + r() * 45;
    g.fillStyle = `rgb(${l},${l * 0.78 | 0},${l * 0.5 | 0})`;
    g.fillRect(x, 0, 5, 128);
    g.fillStyle = "rgba(80,50,20,.5)"; g.fillRect(x + 5, 0, 1, 128);
  }
  for (let y = 0; y < 128; y += 32) { g.fillStyle = "rgba(90,55,25,.55)"; g.fillRect(0, y, 256, 3); }
  return canvasTex(c);
}

/** Geometric inlay for the bar's lowered ceiling. */
export function inlayTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#6a4426"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#c89b5e"; g.lineWidth = 4;
  for (let y = 0; y <= 256; y += 64) for (let x = 0; x <= 256; x += 64) {
    g.beginPath(); g.moveTo(x, y - 28); g.lineTo(x + 28, y); g.lineTo(x, y + 28); g.lineTo(x - 28, y); g.closePath(); g.stroke();
    g.fillStyle = "#a47442"; g.beginPath(); g.arc(x + 32, y + 32, 5, 0, Math.PI * 2); g.fill();
  }
  return canvasTex(c);
}

/** Carved timber sign with the name. */
export function signTexture(text = "THE WOK") {
  const [c, g] = canvas(1024, 256);
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, "#4a2c18"); grd.addColorStop(1, "#3a2212");
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  const r = rng(21);
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = `rgba(20,10,4,${0.15 + r() * 0.25})`;
    g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.bezierCurveTo(300, y + 10, 700, y - 10, 1024, y + 4); g.stroke();
  }
  g.strokeStyle = "#c9a157"; g.lineWidth = 6; g.strokeRect(18, 18, 988, 220);
  g.font = "600 150px 'Cormorant Garamond', Georgia, serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#1b0e06"; g.fillText(text, 516, 138);
  g.fillStyle = "#e8c27a"; g.fillText(text, 512, 132);
  return canvasTex(c);
}

/** Hotel facade: window grid. Returns { map, emissiveMap }. */
export function facadeTextures(seed, tint = [226, 214, 196]) {
  const [c, g] = canvas(256, 512);
  const [e, ge] = canvas(256, 512);
  const r = rng(seed);
  g.fillStyle = `rgb(${tint[0]},${tint[1]},${tint[2]})`; g.fillRect(0, 0, 256, 512);
  ge.fillStyle = "#000"; ge.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 32) {
    g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, y + 27, 256, 5); // balcony slab
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = `rgb(${40 + r() * 30},${55 + r() * 30},${70 + r() * 30})`;
      g.fillRect(x + 5, y + 6, 22, 19);
      g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(x + 5, y + 6, 22, 3);
      if (r() < 0.42) {
        const w = 0.6 + r() * 0.4;
        ge.fillStyle = `rgb(${255 * w | 0},${200 * w | 0},${130 * w | 0})`;
        ge.fillRect(x + 5, y + 6, 22, 19);
      }
    }
  }
  return { map: canvasTex(c), emissiveMap: canvasTex(e) };
}

/** A striped café awning. */
export function awningTexture(a = "#b8332e", b = "#f3ead8") {
  const [c, g] = canvas(256, 64);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? a : b; g.fillRect(x, 0, 32, 64); }
  return canvasTex(c);
}

/** Olive / generic foliage card: many small leaves on transparency. */
export function leafCardTexture({ seed = 1, color = [96, 112, 64], long = 1 } = {}) {
  const [c, g] = canvas(256, 256);
  const r = rng(seed);
  for (let i = 0; i < 150; i++) {
    const x = 20 + r() * 216, y = 20 + r() * 216;
    const a = r() * Math.PI * 2, L = (10 + r() * 12) * long, W = 3 + r() * 2.5;
    const k = 0.7 + r() * 0.5;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = `rgb(${color[0] * k | 0},${color[1] * k | 0},${color[2] * k | 0})`;
    g.beginPath(); g.ellipse(0, 0, L, W, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,230,.18)"; g.beginPath(); g.ellipse(-L * 0.2, -W * 0.3, L * 0.6, W * 0.35, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // fade the card edge so the cards do not read as squares
  const t = canvasTex(c);
  return t;
}

/** A palm frond: a central rib with drooping leaflets (u along the frond). */
export function frondTexture() {
  const [c, g] = canvas(512, 128);
  g.clearRect(0, 0, 512, 128);
  g.strokeStyle = "#5f6a33"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 64); g.lineTo(512, 64); g.stroke();
  const r = rng(9);
  for (let x = 14; x < 500; x += 7) {
    const len = 56 * Math.sin((x / 512) * Math.PI) * (0.85 + r() * 0.3) + 6;
    for (const s of [-1, 1]) {
      const k = 0.75 + r() * 0.45;
      g.strokeStyle = `rgb(${(70 + r() * 25) * k | 0},${(105 + r() * 30) * k | 0},${(40 + r() * 15) * k | 0})`;
      g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 10, 64 + s * len * 0.5, x + 18, 64 + s * len); g.stroke();
    }
  }
  return canvasTex(c);
}

/** Soft round glow (used for floor rings and bulbs). */
export function ringTexture() {
  const [c, g] = canvas(256, 256);
  const grd = g.createRadialGradient(128, 128, 70, 128, 128, 126);
  grd.addColorStop(0, "rgba(255,255,255,0)");
  grd.addColorStop(0.72, "rgba(255,255,255,.18)");
  grd.addColorStop(0.86, "rgba(255,255,255,1)");
  grd.addColorStop(0.92, "rgba(255,255,255,.9)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  return canvasTex(c, { srgb: false });
}

/** Image from the main site, as a texture (paintings, TV screens). */
export function sitePhoto(name) {
  const t = new THREE.Texture();
  const p = new Promise((res) => loader.load(`${import.meta.env.BASE_URL}assets/img/${name}.webp`, (img) => {
    t.image = img.image; t.needsUpdate = true; done++; onProgress(done / pending.length); res();
  }, undefined, () => { done++; res(); }));
  pending.push(p);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}
