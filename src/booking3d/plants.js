/* Palms, olive trees and potted plants, built from simple geometry and
   alpha-cut leaf cards. Each species is a Kit placed into the batch. */
import * as THREE from "three";
import { Kit, cyl, lathe, mat } from "./geo.js";

const PI = Math.PI;
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967296;
}

/** A coconut palm: leaning, slightly tapered ringed trunk + a crown of drooping fronds. */
export function palmKit(M, seed = 1, height = 8) {
  const r = rng(seed);
  const k = new Kit();
  const lean = 0.6 + r() * 1.4, dir = r() * PI * 2;
  const trunk = new THREE.CylinderGeometry(0.15, 0.24, height, 9, 14);
  const p = trunk.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + height / 2) / height;
    const off = lean * t * t;
    p.setX(i, p.getX(i) + Math.cos(dir) * off);
    p.setZ(i, p.getZ(i) + Math.sin(dir) * off);
  }
  trunk.computeVertexNormals();
  k.add(trunk, M.trunk, mat(0, height / 2, 0));
  const top = new THREE.Vector3(Math.cos(dir) * lean, height, Math.sin(dir) * lean);
  k.add(new THREE.SphereGeometry(0.3, 10, 8), M.bark, mat(top.x, top.y - 0.1, top.z));
  const fronds = 13;
  for (let i = 0; i < fronds; i++) {
    const len = 3.2 + r() * 1.4, wid = 1.1;
    const g = new THREE.PlaneGeometry(len, wid, 10, 1);
    const pp = g.attributes.position;
    const droop = 0.55 + r() * 0.5;
    for (let j = 0; j < pp.count; j++) {
      const u = (pp.getX(j) + len / 2) / len;
      const v = pp.getY(j) / (wid / 2);
      pp.setX(j, u * len);
      pp.setY(j, 0.6 * u * len * (1 - u) * 0.9 - droop * u * u * len * 0.55 - Math.abs(v) * 0.12);
      pp.setZ(j, v * (wid / 2) * (1 - u * 0.5));
    }
    g.computeVertexNormals();
    const yaw = (i / fronds) * PI * 2 + r() * 0.3;
    const pitch = (r() - 0.3) * 0.5;
    k.add(g, M.frond, mat(top.x, top.y, top.z, 0, yaw, pitch), { cast: true, receive: false });
  }
  return k;
}

/** An olive tree: twisted trunk, a soft canopy of leaf cards. */
export function oliveKit(M, seed = 2, scale = 1) {
  const r = rng(seed);
  const k = new Kit();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2 + r();
    const g = new THREE.CylinderGeometry(0.05 * scale, 0.11 * scale, 1.9 * scale, 7, 6);
    const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const t = (p.getY(j) + 0.95 * scale) / (1.9 * scale);
      p.setX(j, p.getX(j) + Math.cos(a) * t * t * 0.45 * scale + Math.sin(t * 6 + i) * 0.04);
      p.setZ(j, p.getZ(j) + Math.sin(a) * t * t * 0.45 * scale);
    }
    g.computeVertexNormals();
    k.add(g, M.bark, mat(0, 0.95 * scale, 0));
  }
  const card = new THREE.PlaneGeometry(0.95 * scale, 0.95 * scale);
  for (let i = 0; i < 46; i++) {
    const th = r() * PI * 2, ph = Math.acos(1 - r() * 1.6);
    const rad = (0.55 + r() * 0.55) * scale;
    const x = Math.sin(ph) * Math.cos(th) * rad * 1.25;
    const z = Math.sin(ph) * Math.sin(th) * rad * 1.25;
    const y = (2.1 + Math.cos(ph) * rad * 0.75) * scale;
    k.add(card, M.olive, mat(x, y, z, r() * PI, r() * PI, r() * PI), { cast: true, receive: false });
  }
  return k;
}

/** Terracotta pot (lathe), for olive trees and indoor plants. */
export function potKit(M, rad = 0.45, h = 0.7) {
  const k = new Kit();
  k.add(lathe([[0, 0], [rad * 0.7, 0], [rad * 0.78, 0.03], [rad, h * 0.92], [rad * 1.06, h * 0.95], [rad * 1.06, h], [rad * 0.94, h], [0, h * 0.94]], 24), M.terracotta);
  return k;
}

/** Leafy potted plant (monstera-like). */
export function pottedKit(M, seed = 3, scale = 1) {
  const r = rng(seed);
  const k = potKit(M, 0.26 * scale, 0.5 * scale);
  const card = new THREE.PlaneGeometry(0.7 * scale, 0.7 * scale);
  for (let i = 0; i < 14; i++) {
    const a = r() * PI * 2, d = r() * 0.25 * scale;
    k.add(card, M.foliage, mat(Math.cos(a) * d, (0.75 + r() * 0.6) * scale, Math.sin(a) * d, r() * 0.8 - 0.4, a, r() * 0.8 - 0.4), { cast: true, receive: false });
  }
  return k;
}

/** Potted olive tree. */
export function pottedOliveKit(M, seed = 5) {
  const k = potKit(M, 0.45, 0.72);
  const o = oliveKit(M, seed, 0.9);
  for (const p of o.parts) k.add(p.geo, p.material, mat(0, 0.6, 0), p.opts);
  return k;
}
export { cyl };
