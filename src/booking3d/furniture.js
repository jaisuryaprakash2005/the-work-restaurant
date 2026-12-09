/* Tables, chairs, place settings, and the invisible click targets for every
   seat and table. Each chair or table is a Kit of parts in its own frame
   (front = +z), placed into the static batch once per seat. */
import * as THREE from "three";
import { Batch, Kit, box, cyl, lathe, mat } from "./geo.js";
import { TABLES } from "./layout.js";
import { wineGlass } from "./hall.js";

const PI = Math.PI;

function kits(M) {
  const K = {};

  /* cane armchair: walnut frame, cane back, mustard cushion */
  K.cane = new Kit();
  for (const [x, z] of [[-0.23, 0.22], [0.23, 0.22]]) K.cane.add(box(0.045, 0.66, 0.045), M.walnutDark, mat(x, 0.33, z));
  for (const x of [-0.23, 0.23]) K.cane.add(box(0.045, 0.98, 0.045), M.walnutDark, mat(x, 0.49, -0.22, -0.06));
  K.cane.add(box(0.5, 0.06, 0.5), M.walnutDark, mat(0, 0.43, 0));
  K.cane.add(box(0.46, 0.09, 0.44), M.cushion, mat(0, 0.5, 0.01));
  K.cane.add(box(0.5, 0.06, 0.05), M.walnutDark, mat(0, 0.95, -0.25, -0.06));
  K.cane.add(box(0.43, 0.36, 0.01), M.cane, mat(0, 0.74, -0.235, -0.06), { cast: true, receive: false });
  for (const x of [-0.25, 0.25]) K.cane.add(box(0.05, 0.04, 0.5), M.walnutDark, mat(x, 0.68, -0.01));
  K.cane.add(box(0.4, 0.3, 0.07), M.velvetOlive, mat(0, 0.71, -0.19, -0.1));

  /* tub chair: rattan drum open at the front, velvet cushion */
  const tub = (cush) => {
    const k = new Kit();
    const drum = new THREE.CylinderGeometry(0.37, 0.34, 0.7, 28, 1, true, PI * 0.28, PI * 1.44);
    k.add(drum, M.rattan, mat(0, 0.36, 0));
    k.add(new THREE.CylinderGeometry(0.375, 0.375, 0.04, 28, 1, false, PI * 0.28, PI * 1.44), M.walnutDark, mat(0, 0.72, 0));
    k.add(cyl(0.33, 0.33, 0.12, 24), cush, mat(0, 0.44, 0.02));
    k.add(cyl(0.32, 0.32, 0.36, 24), M.rattan, mat(0, 0.18, 0));
    k.add(box(0.5, 0.32, 0.12), cush, mat(0, 0.66, -0.24, -0.15));
    return k;
  };
  K.tub = tub(M.velvetOlive);
  K.tubRust = tub(M.velvetRust);

  /* brass bar stool, leather seat */
  K.stool = new Kit();
  K.stool.add(cyl(0.22, 0.24, 0.03, 24), M.brass, mat(0, 0.015, 0));
  K.stool.add(cyl(0.028, 0.028, 0.76, 10), M.brass, mat(0, 0.4, 0));
  K.stool.add(new THREE.TorusGeometry(0.19, 0.012, 6, 24), M.brass, mat(0, 0.3, 0, PI / 2));
  K.stool.add(cyl(0.21, 0.19, 0.09, 24), M.leather, mat(0, 0.8, 0));

  /* teak outdoor chair with slatted seat and back */
  K.teak = new Kit();
  for (const [x, z] of [[-0.2, 0.2], [0.2, 0.2]]) K.teak.add(box(0.04, 0.44, 0.04), M.teak, mat(x, 0.22, z));
  for (const x of [-0.2, 0.2]) K.teak.add(box(0.04, 0.88, 0.04), M.teak, mat(x, 0.44, -0.2, -0.08));
  for (let i = 0; i < 4; i++) K.teak.add(box(0.44, 0.025, 0.09), M.teak, mat(0, 0.45, -0.15 + i * 0.105));
  for (let i = 0; i < 3; i++) K.teak.add(box(0.42, 0.07, 0.02), M.teak, mat(0, 0.62 + i * 0.1, -0.22 - i * 0.008, -0.08));
  K.teak.add(box(0.4, 0.05, 0.4), M.cushion, mat(0, 0.485, 0.01));

  /* round walnut table with a fluted pedestal and brass bands */
  const round = (r) => {
    const k = new Kit();
    k.add(cyl(r, r, 0.05, 40), M.walnut, mat(0, 0.745, 0));
    k.add(cyl(r - 0.03, r - 0.05, 0.05, 40), M.walnutDark, mat(0, 0.7, 0));
    k.add(lathe([[0, 0], [0.3, 0], [0.3, 0.04], [0.14, 0.08], [0.11, 0.12], [0.1, 0.6], [0.14, 0.68], [0, 0.68]], 24), M.walnutDark);
    for (const y of [0.18, 0.5]) k.add(cyl(0.112, 0.112, 0.04, 24), M.brass, mat(0, y, 0));
    return k;
  };
  K.round46 = round(0.46);
  K.round56 = round(0.56);

  K.square = new Kit();
  K.square.add(box(0.92, 0.05, 0.92), M.walnut, mat(0, 0.745, 0));
  K.square.add(cyl(0.09, 0.09, 0.7, 16), M.walnutDark, mat(0, 0.36, 0));
  K.square.add(box(0.56, 0.05, 0.56), M.walnutDark, mat(0, 0.025, 0));
  K.square.add(cyl(0.1, 0.1, 0.04, 16), M.brass, mat(0, 0.3, 0));

  K.deckTable = new Kit();
  K.deckTable.add(box(0.74, 0.04, 0.74), M.teak, mat(0, 0.74, 0));
  for (const [x, z] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) K.deckTable.add(box(0.045, 0.72, 0.045), M.teak, mat(x, 0.36, z));

  K.rect = new Kit();
  K.rect.add(box(1.6, 0.045, 0.9), M.teak, mat(0, 0.745, 0));
  for (const [x, z] of [[-0.72, -0.37], [0.72, -0.37], [-0.72, 0.37], [0.72, 0.37]]) K.rect.add(box(0.05, 0.72, 0.05), M.teak, mat(x, 0.36, z));
  K.rect.add(box(1.4, 0.05, 0.05), M.teak, mat(0, 0.66, -0.37));
  K.rect.add(box(1.4, 0.05, 0.05), M.teak, mat(0, 0.66, 0.37));

  K.low = new Kit();
  K.low.add(box(1.3, 0.05, 0.7), M.teak, mat(0, 0.44, 0));
  K.low.add(box(1.2, 0.4, 0.6), M.walnutDark, mat(0, 0.2, 0));

  /* lamp on indoor tables, candle on outdoor ones */
  K.lamp = new Kit(); // a low cordless lamp, kept under a seated diner's eye line
  K.lamp.add(cyl(0.05, 0.06, 0.02, 16), M.brass, mat(0, 0.78, 0));
  K.lamp.add(cyl(0.01, 0.01, 0.1, 8), M.brass, mat(0, 0.83, 0));
  K.lamp.add(new THREE.CylinderGeometry(0.05, 0.085, 0.08, 20, 1, true), M.tableShade, mat(0, 0.91, 0), { cast: false, receive: false });
  K.lamp.add(new THREE.SphereGeometry(0.018, 8, 6), M.bulb, mat(0, 0.89, 0), { cast: false, receive: false });

  K.candle = new Kit();
  K.candle.add(cyl(0.035, 0.04, 0.02, 12), M.brass, mat(0, 0.78, 0));
  K.candle.add(cyl(0.012, 0.012, 0.22, 8), M.brass, mat(0, 0.89, 0));
  K.candle.add(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 14, 1, true), M.wineGlass, mat(0, 1.04, 0), { cast: false, receive: false });
  K.candle.add(new THREE.SphereGeometry(0.014, 8, 6), M.flame, mat(0, 1.03, 0, 0, 0, 0, 1, 1.8, 1), { cast: false, receive: false });

  /* place setting, laid towards +z from the seat side: plate, napkin, cutlery, glass */
  K.setting = new Kit();
  K.setting.add(lathe([[0, 0], [0.12, 0], [0.135, 0.012], [0.14, 0.016], [0, 0.016]], 28), M.ceramic, mat(0, 0.772, 0), { cast: false });
  K.setting.add(lathe([[0, 0], [0.07, 0], [0.085, 0.012], [0, 0.012]], 24), M.ceramic, mat(0, 0.788, 0), { cast: false });
  K.setting.add(box(0.1, 0.012, 0.17), M.linen, mat(0.21, 0.778, 0), { cast: false });
  K.setting.add(box(0.016, 0.006, 0.18), M.steel, mat(0.2, 0.788, 0), { cast: false });
  K.setting.add(box(0.016, 0.006, 0.2), M.steel, mat(-0.19, 0.775, 0), { cast: false });
  K.setting.add(wineGlass(), M.wineGlass, mat(-0.17, 0.77, 0.16), { cast: false, receive: false });
  return K;
}

/** Builds all furniture. Returns pick targets and availability rings. */
export function buildFurniture(M, scene) {
  const group = new THREE.Group();
  group.name = "furniture";
  scene.add(group);
  const B = new Batch();
  const K = kits(M);
  const picks = [];
  const pickMat = new THREE.MeshBasicMaterial({ visible: false });
  const seatGeo = new THREE.BoxGeometry(0.62, 1.1, 0.62);
  const rings = new THREE.Group();
  rings.name = "rings";
  scene.add(rings);

  for (const t of TABLES) {
    const tm = mat(t.x, 0, t.z);
    // the table itself
    if (t.shape === "round") (t.r < 0.5 ? K.round46 : K.round56).place(B, tm);
    else if (t.shape === "square") (t.outdoor ? K.deckTable : K.square).place(B, tm);
    else if (t.shape === "rect") K.rect.place(B, tm);
    else if (t.shape === "low") K.low.place(B, tm);
    if (["round", "square"].includes(t.shape) && !t.outdoor) K.lamp.place(B, tm);
    if (t.outdoor || t.shape === "rect") K.candle.place(B, tm);

    for (const s of t.seats) {
      const sm = mat(s.x, 0, s.z, 0, s.yaw);
      const chair = { cane: K.cane, tub: t.zone === "lounge" ? K.tubRust : K.tub, stool: K.stool, teak: K.teak }[s.type];
      if (chair) chair.place(B, sm);
      // place setting on the table edge in front of this seat
      if (t.shape === "rect") {
        K.setting.place(B, mat(s.x, 0, t.z - Math.sign(t.z - s.z) * 0.25, 0, s.yaw));
      } else if (t.shape === "bar") {
        B.add(wineGlass(), M.wineGlass, mat(s.x + 0.12, 1.155, s.z + 0.8), { cast: false, receive: false });
      } else if (t.shape !== "low") {
        const dx = t.x - s.x, dz = t.z - s.z, d = Math.hypot(dx, dz);
        const edge = t.r ? t.r - 0.2 : (t.s || 0.9) / 2 - 0.19;
        K.setting.place(B, mat(t.x - (dx / d) * edge, 0, t.z - (dz / d) * edge, 0, s.yaw));
      }
      // click target for the seat
      const p = new THREE.Mesh(seatGeo, pickMat);
      p.position.set(s.x, 0.55, s.z);
      p.userData = { kind: "seat", table: t, seat: s };
      picks.push(p);
    }
    // click target for the table top
    let tg;
    if (t.shape === "round") tg = new THREE.CylinderGeometry(t.r, t.r, 0.8, 16);
    else if (t.shape === "bar") tg = new THREE.BoxGeometry(t.w, 1.15, t.d);
    else tg = new THREE.BoxGeometry(t.w || t.s, t.shape === "low" ? 0.5 : 0.8, t.d || t.s);
    const p = new THREE.Mesh(tg, pickMat);
    p.position.set(t.x, t.shape === "bar" ? 0.58 : 0.4, t.z);
    p.userData = { kind: "table", table: t };
    picks.push(p);

    // availability ring on the floor
    const rad = t.shape === "bar" ? 0 : t.shape === "round" ? t.r + 0.95 : t.shape === "rect" ? 1.55 : t.shape === "low" ? 1.75 : (t.s || 0.9) / 2 + 0.95;
    const ringMat = new THREE.MeshBasicMaterial({ map: M.ringTex, transparent: true, depthWrite: false, color: 0xf2c46d, opacity: 0.9, toneMapped: false });
    let ring;
    if (t.shape === "bar") {
      ring = new THREE.Mesh(new THREE.PlaneGeometry(t.w + 1.6, 2.2), ringMat);
      ring.position.set(t.x, 0.02, t.z - 0.75);
    } else {
      ring = new THREE.Mesh(new THREE.PlaneGeometry(rad * 2, rad * 2), ringMat);
      ring.position.set(t.x, t.zone === "deck" || t.zone === "cabana" ? 0.06 : 0.02, t.z);
    }
    ring.rotation.x = -PI / 2;
    ring.renderOrder = 2;
    ring.visible = false;
    ring.userData.table = t;
    t.ring = ring;
    rings.add(ring);
  }
  for (const p of picks) { p.updateMatrixWorld(true); }
  B.build(group);
  return { group, picks, rings };
}
