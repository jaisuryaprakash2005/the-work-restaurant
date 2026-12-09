/* Geometry helpers and the static batcher. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();

/** Matrix from position, rotation (x, y, z radians) and optional scale. */
export function mat(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return _m.clone().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
}

/** Scale a geometry's UVs. */
export function scaleUV(g, su, sv = su) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}

/** A box whose UVs are in metres on every face, so tiled textures keep their size. */
export function box(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]);
  }
  return g;
}
export const cyl = (rt, rb, h, seg = 16, open = false) => {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
  return scaleUV(g, Math.PI * 2 * Math.max(rt, rb), h);
};
export const plane = (w, h) => scaleUV(new THREE.PlaneGeometry(w, h), w, h);
export const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/**
 * Collects static meshes and merges them per material, so the whole venue
 * draws in a few dozen calls instead of thousands.
 */
export class Batch {
  constructor() { this.groups = new Map(); }
  add(geo, material, matrix, { cast = true, receive = true } = {}) {
    const key = material.uuid + (cast ? "c" : "") + (receive ? "r" : "");
    let g = this.groups.get(key);
    if (!g) this.groups.set(key, (g = { material, cast, receive, list: [] }));
    let geom = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const name of Object.keys(geom.attributes)) if (!["position", "normal", "uv"].includes(name)) geom.deleteAttribute(name);
    if (!geom.attributes.uv) geom.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(geom.attributes.position.count * 2), 2));
    geom.clearGroups();
    if (matrix) geom.applyMatrix4(matrix);
    g.list.push(geom);
    return this;
  }
  build(parent) {
    for (const g of this.groups.values()) {
      const merged = mergeGeometries(g.list, false);
      g.list.forEach((x) => x.dispose());
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, g.material);
      mesh.castShadow = g.cast;
      mesh.receiveShadow = g.receive;
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.groups.clear();
  }
}

/** Parts in a local frame, placed many times: `kit.place(batch, matrix)`. */
export class Kit {
  constructor() { this.parts = []; }
  add(geo, material, matrix = null, opts) {
    if (matrix) geo = geo.clone().applyMatrix4(matrix);
    this.parts.push({ geo, material, opts });
    return this;
  }
  place(batch, matrix) {
    for (const p of this.parts) batch.add(p.geo, p.material, matrix, p.opts);
  }
}
