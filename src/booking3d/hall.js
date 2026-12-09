/* The building: hall shell, ceiling, glass wall, jali screens, bar, banquette,
   pictures, TVs and pendants. `lower` stays visible in the floor plan; `upper`
   (roof, ceiling and everything hanging from it) is hidden there. */
import * as THREE from "three";
import { Batch, Kit, box, cyl, plane, lathe, mat } from "./geo.js";
import { HALL, TABLES } from "./layout.js";
import { sitePhoto } from "./textures.js";

const { x0, x1, zSea, zFront, h: H, door } = HALL;
const PI = Math.PI;

export function buildHall(M, scene) {
  const lower = new THREE.Group();
  const upper = new THREE.Group();
  lower.name = "hall-lower"; upper.name = "hall-upper";
  scene.add(lower, upper);
  const L = new Batch();
  const U = new Batch();
  const W = x1 - x0, D = zFront - zSea, cz = (zFront + zSea) / 2;
  const noShadow = { cast: false, receive: false };

  /* ---------- floor, walls, roof ---------- */
  L.add(plane(W, D), M.floor, mat(0, 0, cz, -PI / 2), { cast: false });
  L.add(box(0.4, H + 0.6, D + 0.8), M.plaster, mat(x0 - 0.2, (H + 0.6) / 2, cz));
  L.add(box(0.4, H + 0.6, D + 0.8), M.plaster, mat(x1 + 0.2, (H + 0.6) / 2, cz));
  const segW = (W / 2 + 0.4) - door;
  for (const s of [-1, 1]) {
    L.add(box(segW, H + 0.6, 0.4), M.plaster, mat(s * (door + segW / 2), (H + 0.6) / 2, zFront + 0.2));
    L.add(box(segW, H + 0.6, 0.12), M.facade, mat(s * (door + segW / 2), (H + 0.6) / 2, zFront + 0.46));
  }
  L.add(box(door * 2, H + 0.6 - 3.2, 0.4), M.plaster, mat(0, 3.2 + (H + 0.6 - 3.2) / 2, zFront + 0.2));
  L.add(box(door * 2, H + 0.6 - 3.2, 0.12), M.facade, mat(0, 3.2 + (H + 0.6 - 3.2) / 2, zFront + 0.46));
  // door frame
  for (const s of [-1, 1]) L.add(box(0.16, 3.25, 0.6), M.walnutDark, mat(s * (door + 0.02), 1.62, zFront + 0.2));
  L.add(box(door * 2 + 0.3, 0.16, 0.6), M.walnutDark, mat(0, 3.25, zFront + 0.2));
  // slid-open glass doors on the street side
  for (const s of [-1, 1]) L.add(plane(1.8, 3.1), M.glass, mat(s * 2.75, 1.6, zFront + 0.6), noShadow);
  // roof slab (shadows) and its edge
  U.add(box(W + 1.2, 0.45, D + 1.2), M.plasterOut, mat(0, H + 0.32, cz));

  /* ---------- ceiling: reed slats, walnut coffers, cove light ---------- */
  U.add(plane(W, D), M.slats, mat(0, H - 0.01, cz, PI / 2), { cast: false });
  for (let z = zSea + 1.9; z < zFront; z += 3.2) U.add(box(W, 0.34, 0.3), M.walnutDark, mat(0, H - 0.17, z));
  for (let x = x0 + 2; x < x1; x += 4) U.add(box(0.3, 0.42, D), M.walnutDark, mat(x, H - 0.21, cz));
  for (const s of [-1, 1]) {
    U.add(box(0.5, 0.14, D), M.plaster, mat(s * (W / 2 - 0.25), H - 0.62, cz));
    U.add(box(0.04, 0.03, D - 0.4), M.led, mat(s * (W / 2 - 0.52), H - 0.56, cz), noShadow);
  }
  U.add(box(W, 0.14, 0.5), M.plaster, mat(0, H - 0.62, zFront - 0.25));

  /* ---------- glass wall to the sea ---------- */
  const glassW = W / 2 - HALL.seaDoor;
  for (const s of [-1, 1]) {
    const cx = s * (HALL.seaDoor + glassW / 2);
    L.add(plane(glassW, H - 0.25), M.glass, mat(cx, (H - 0.25) / 2 + 0.12, zSea), noShadow);
    L.add(box(glassW, 0.12, 0.2), M.walnutDark, mat(cx, 0.06, zSea));
    L.add(box(glassW, 0.08, 0.14), M.walnutDark, mat(cx, 3.15, zSea));
  }
  L.add(box(W, 0.3, 0.3), M.walnutDark, mat(0, H - 0.15, zSea));
  for (let x = x0; x <= x1 + 0.01; x += 2) {
    if (Math.abs(x) < HALL.seaDoor - 0.01) continue;
    L.add(box(0.12, H, 0.16), M.walnutDark, mat(x, H / 2, zSea));
  }
  for (const s of [-1, 1]) L.add(box(0.2, H, 0.24), M.walnutDark, mat(s * HALL.seaDoor, H / 2, zSea));

  /* ---------- jali screens in front of the glass ---------- */
  for (const x of [-17.2, -13.2, -9.2, -5.4, 5.4, 9.2, 13.2, 17.2]) {
    const z = zSea + 0.42;
    L.add(plane(1.6, 3.6), M.jali, mat(x, 1.95, z));
    L.add(box(1.72, 0.1, 0.12), M.walnutDark, mat(x, 3.8, z));
    L.add(box(1.72, 0.16, 0.16), M.walnutDark, mat(x, 0.08, z));
    for (const s of [-1, 1]) L.add(box(0.08, 3.8, 0.1), M.walnutDark, mat(x + s * 0.82, 1.9, z));
  }

  /* ---------- bar ---------- */
  const bx = 11.2, bz = 10.35, bw = 9.2;
  L.add(box(bw, 1.04, 0.6), M.walnutDark, mat(bx, 0.52, bz + 0.05));
  const rib = cyl(0.13, 0.13, bw, 18);
  for (const y of [0.18, 0.44, 0.7, 0.96]) L.add(rib, M.walnut, mat(bx, y, bz - 0.3, 0, 0, PI / 2));
  for (const s of [-1, 1]) L.add(cyl(0.42, 0.42, 1.06, 24), M.walnut, mat(bx + s * bw / 2, 0.53, bz, 0, 0, 0, 1, 1, 0.98));
  L.add(box(bw + 0.9, 0.07, 1.0), M.walnutDark, mat(bx, 1.12, bz - 0.05));
  L.add(cyl(0.025, 0.025, bw, 10), M.brass, mat(bx, 0.24, bz - 0.62, 0, 0, PI / 2));
  for (let x = bx - bw / 2 + 0.4; x < bx + bw / 2; x += 1.5) L.add(cyl(0.015, 0.015, 0.22, 6), M.brass, mat(x, 0.13, bz - 0.55, PI / 2.6));
  L.add(box(bw, 0.03, 0.04), M.led, mat(bx, 0.03, bz - 0.46), noShadow);
  // back bar: low cabinet, arched niches with shelves and bottles
  L.add(box(14.6, 0.95, 0.6), M.walnutDark, mat(10.5, 0.475, zFront - 0.3));
  L.add(box(14.8, 0.05, 0.66), M.walnut, mat(10.5, 0.975, zFront - 0.3));
  const niches = [6.4, 9.3, 12.2, 15.1];
  const arch = (cx, w, y0, y1) => {
    const r = w / 2, p = new THREE.Path();
    p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, y1 - r);
    p.absarc(cx, y1 - r, r, 0, PI, false); p.lineTo(cx - r, y0);
    return p;
  };
  const front = new THREE.Shape();
  front.moveTo(2.2, 1.0); front.lineTo(x1, 1.0); front.lineTo(x1, H); front.lineTo(2.2, H); front.lineTo(2.2, 1.0);
  for (const cx of niches) front.holes.push(arch(cx, 2.0, 1.15, 4.1));
  const frontGeo = new THREE.ExtrudeGeometry(front, { depth: 0.38, bevelEnabled: false, curveSegments: 18 });
  L.add(frontGeo, M.plaster, mat(0, 0, zFront - 0.38));
  const nicheBack = new THREE.ShapeGeometry(new THREE.Shape(arch(0, 2.0, 1.15, 4.1).getPoints(24)));
  for (const cx of niches) {
    L.add(nicheBack, M.niche, mat(cx, 0, zFront - 0.005, 0, PI), noShadow);
    for (const y of [1.55, 2.15, 2.75, 3.35]) {
      L.add(box(1.96, 0.045, 0.34), M.walnut, mat(cx, y, zFront - 0.2));
      L.add(box(1.9, 0.012, 0.02), M.led, mat(cx, y - 0.03, zFront - 0.35), noShadow);
    }
  }
  const bottle = lathe([[0, 0], [0.038, 0], [0.04, 0.02], [0.04, 0.2], [0.03, 0.24], [0.013, 0.27], [0.013, 0.33], [0.016, 0.335], [0, 0.34]], 10);
  const tall = lathe([[0, 0], [0.032, 0], [0.034, 0.02], [0.034, 0.24], [0.016, 0.3], [0.012, 0.37], [0, 0.375]], 10);
  const bmats = [M.bottleAmber, M.bottleGreen, M.bottleClear];
  let k = 0;
  for (const cx of niches) for (const y of [1.575, 2.175, 2.775, 3.375]) {
    for (let i = 0; i < 9; i++) {
      if ((k * 7 + i * 3) % 11 === 0) continue;
      const g = (i + k) % 3 === 0 ? tall : bottle;
      L.add(g, bmats[(i * 5 + k) % 3], mat(cx - 0.84 + i * 0.21, y + 0.022, zFront - 0.2 + ((i % 2) ? 0.05 : -0.04)), noShadow);
    }
    k++;
  }
  // bottles + glasses on the back counter, coffee machine
  L.add(box(0.62, 0.45, 0.42), M.steel, mat(10.75, 1.22, zFront - 0.32));
  L.add(box(0.5, 0.08, 0.3), M.black, mat(10.75, 1.05, zFront - 0.52));
  // lowered inlaid ceiling over the bar, with a lit edge
  U.add(box(12.2, 0.3, 5.3), M.inlay, mat(11.6, H - 0.75, 11.25));
  U.add(box(12.3, 0.03, 0.03), M.led, mat(11.6, H - 0.92, 8.58), noShadow);
  U.add(box(0.03, 0.03, 5.3), M.led, mat(5.48, H - 0.92, 11.25), noShadow);
  // hanging glass racks with upside-down wine glasses
  const wine = wineGlass();
  for (const rx of [7.4, 10.3, 13.2]) {
    U.add(box(1.7, 0.03, 0.42), M.brass, mat(rx, 2.5, bz - 0.05));
    for (const s of [-1, 1]) U.add(cyl(0.008, 0.008, H - 1.07 - 2.5, 6), M.brass, mat(rx + s * 0.8, 2.5 + (H - 1.07 - 2.5) / 2, bz - 0.05));
    for (let i = 0; i < 6; i++) for (const dz of [-0.1, 0.1]) U.add(wine, M.wineGlass, mat(rx - 0.68 + i * 0.27, 2.48, bz - 0.05 + dz, PI), noShadow);
  }

  /* ---------- banquette and the walnut slat wall ---------- */
  const bz0 = 0.6, bz1 = 12.8, blen = bz1 - bz0, bmid = (bz0 + bz1) / 2;
  L.add(box(0.95, 0.42, blen), M.velvetRust, mat(x0 + 0.48, 0.21, bmid));
  L.add(box(0.92, 0.12, blen - 0.04), M.velvetRust, mat(x0 + 0.5, 0.48, bmid));
  for (let z = bz0 + 0.6; z < bz1; z += 1.2) L.add(box(0.24, 0.62, 1.16), M.velvetRust, mat(x0 + 0.2, 0.86, z, 0, 0, -0.12));
  const pillows = [M.velvetOlive, M.cushion, M.velvetMustard];
  for (let i = 0, z = bz0 + 0.5; z < bz1 - 0.2; z += 1.05, i++) {
    L.add(box(0.16, 0.38, 0.38), pillows[i % 3], mat(x0 + 0.42, 0.76, z + ((i * 37) % 10) / 40, 0, (i % 2 ? 0.3 : -0.25), -0.2));
  }
  for (let z = bz0 - 0.2; z <= bz1 + 0.2; z += 0.1) {
    const d = Math.min(z - (bz0 - 0.2), bz1 + 0.2 - z);
    const cut = d < 1 ? (1 - Math.sqrt(Math.max(0, 1 - (1 - d) ** 2))) : 0;
    const hgt = 3.4 - cut * 1.1;
    L.add(box(0.05, hgt, 0.07), M.walnut, mat(x0 + 0.05, 0.45 + hgt / 2, z));
  }
  L.add(box(0.03, 0.03, blen), M.led, mat(x0 + 0.1, 3.9, bmid), noShadow);

  /* ---------- pictures (photos from the site) ---------- */
  const frames = [
    // on the slat wall, facing +x
    ["cocktail-neon-sour", 0.66, 1.0, x0 + 0.14, 2.5, 1.6, PI / 2],
    ["combo-duck", 1.2, 0.8, x0 + 0.14, 2.5, 3.8, PI / 2],
    ["cocktail-oolong-fashioned", 0.66, 1.0, x0 + 0.14, 2.5, 6.0, PI / 2],
    ["kitchen-fire", 1.2, 0.8, x0 + 0.14, 2.5, 8.2, PI / 2],
    ["cocktail-yuzu-sunset", 0.66, 1.0, x0 + 0.14, 2.5, 10.5, PI / 2],
    // right wall, facing -x
    ["night-late", 1.4, 0.93, x1 - 0.04, 2.3, -3.4, -PI / 2],
    ["combo-dimsum", 1.4, 0.93, x1 - 0.04, 2.3, 4.8, -PI / 2],
    ["cocktail-jasmine-negroni", 0.8, 1.2, x1 - 0.04, 2.5, 12.3, -PI / 2],
    // front wall, facing -z
    ["dimsum-steam", 1.5, 1.0, -13.8, 2.3, zFront - 0.04, PI],
    ["night-red-room", 0.8, 1.2, -4.6, 2.4, zFront - 0.04, PI]
  ];
  for (const [img, w, h, x, y, z, ry] of frames) {
    const m = mat(x, y, z, 0, ry);
    L.add(box(w + 0.14, h + 0.14, 0.05), M.walnutDark, m.clone().multiply(mat(0, 0, 0.02)));
    L.add(box(w + 0.06, h + 0.06, 0.02), M.brass, m.clone().multiply(mat(0, 0, 0.04)), noShadow);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: sitePhoto(img), roughness: 0.55 }));
    photo.applyMatrix4(m.clone().multiply(mat(0, 0, 0.056)));
    lower.add(photo);
    // picture light
    L.add(box(w * 0.6, 0.04, 0.06), M.brass, m.clone().multiply(mat(0, h / 2 + 0.16, 0.12)), noShadow);
    L.add(box(w * 0.56, 0.01, 0.03), M.led, m.clone().multiply(mat(0, h / 2 + 0.14, 0.14)), noShadow);
  }

  /* ---------- TVs ---------- */
  const tvs = [];
  const tv = (img, w, h, m, parent) => {
    parent === upper ? U.add(box(w + 0.08, h + 0.08, 0.06), M.black, m.clone().multiply(mat(0, 0, -0.035)))
      : L.add(box(w + 0.08, h + 0.08, 0.06), M.black, m.clone().multiply(mat(0, 0, -0.035)));
    const t = sitePhoto(img);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xbbbbbb }));
    screen.applyMatrix4(m);
    parent.add(screen);
    tvs.push({ tex: t, phase: tvs.length * 1.7 });
  };
  for (const s of [-1, 1]) {
    const m = mat(s * 7.3, 3.1, zSea + 0.55);
    tv(s < 0 ? "night-neon" : "cocktail-yuzu-sunset", 2.9, 1.63, m, upper);
    for (const d of [-1, 1]) U.add(cyl(0.012, 0.012, H - 3.95, 6), M.black, mat(s * 7.3 + d * 1, 3.95 + (H - 3.95) / 2, zSea + 0.52));
  }
  tv("night-pour", 2.2, 1.24, mat(-9.4, 2.25, zFront - 0.05, 0, PI), lower);
  L.add(box(3.2, 0.55, 0.45), M.walnutDark, mat(-9.4, 0.275, zFront - 0.25));
  tv("combo-hotpot", 2.0, 1.12, mat(x1 - 0.05, 2.3, 0.6, 0, -PI / 2), lower);

  /* ---------- pendants over the tables ---------- */
  const shade = new THREE.SphereGeometry(0.3, 22, 14, 0, PI * 2, 0.18, PI - 0.5);
  const bulb = new THREE.SphereGeometry(0.06, 10, 8);
  const pend = (x, z, y = 3.25) => {
    U.add(shade, M.weave, mat(x, y, z, 0, 0, 0, 1, 0.86, 1), { cast: false, receive: false });
    U.add(bulb, M.bulb, mat(x, y - 0.05, z), { cast: false, receive: false });
    U.add(cyl(0.006, 0.006, H - y - 0.25, 4), M.black, mat(x, y + 0.25 + (H - y - 0.25) / 2, z), { cast: false, receive: false });
  };
  for (const t of TABLES) if (["dining", "window", "lounge"].includes(t.zone)) pend(t.x, t.z, t.zone === "window" ? 3.35 : 3.1);

  L.build(lower);
  U.build(upper);
  return { lower, upper, tvs };
}

/** A wine glass standing on y = 0 (lathe profile). */
export function wineGlass() {
  return lathe([[0, 0], [0.035, 0], [0.036, 0.004], [0.004, 0.01], [0.004, 0.09], [0.012, 0.1], [0.04, 0.13], [0.043, 0.17], [0.038, 0.205], [0.036, 0.205]], 14);
}
