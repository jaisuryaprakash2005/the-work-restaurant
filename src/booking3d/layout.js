/* =====================================================================
   THE WOK — 3D booking: the floor plan.
   Units are metres. y is up, the sea lies towards -z, the street towards +z.

     z = +29 … +21   road and promenade (street side)
     z = +14         front wall with the entrance (x -1.8 … 1.8)
     z = +14 … -8    the hall: lounge (left), bar (right front), dining (middle),
                     window tables along the glass
     z =  -8         glass wall to the sea, open doors x -2 … 2
     z =  -8 … -21   ocean terrace with two pools and a centre walkway
     z = -21 … -34   sand: sunset deck, beach cabanas, then the sea
   ===================================================================== */

export const HALL = { x0: -18, x1: 18, zSea: -8, zFront: 14, h: 4.8, door: 1.8, seaDoor: 2 };

export const ZONES = [
  { id: "cabana", name: "Beach Cabana", price: 19500, color: "#f2c46d", desc: "A curtained cabana on the sand, sofa seating for six", anchor: [22.6, -21.3] },
  { id: "deck", name: "Sunset Deck", price: 9750, color: "#f0a35e", desc: "Candlelit tables for two on the sand, by the waves", anchor: [-8, -25.6] },
  { id: "terrace", name: "Ocean Terrace", price: 6500, color: "#6cc3c1", desc: "Open air, down the steps, beside the pool", anchor: [0, -14.4] },
  { id: "window", name: "Window Tables", price: 5850, color: "#8fb0d9", desc: "Front row by the glass, facing the sea", anchor: [0, -5.6] },
  { id: "dining", name: "Dining Room", price: 3900, color: "#e5a86c", desc: "Walnut tables and cane armchairs under the pendants", anchor: [0, 2.5] },
  { id: "lounge", name: "Banquette Lounge", price: 3250, color: "#d9765a", desc: "Velvet banquette under the carved walnut wall", anchor: [-14.5, 6.5] },
  { id: "bar", name: "Bar Counter", price: 1950, color: "#c9a157", desc: "Brass stools at the ribbed walnut bar", anchor: [11.2, 8.4] }
];
export const zoneById = Object.fromEntries(ZONES.map((z) => [z.id, z]));

/* Each seat: x, z, yaw (radians, the way the sitter faces), type, label. */
const face = (sx, sz, tx, tz) => Math.atan2(tx - sx, tz - sz);
function seat(t, x, z, type, label) {
  return { x, z, yaw: face(x, z, t.x, t.z), type, label };
}

export const TABLES = [];
let n = 0;
function table(zone, x, z, shape, extra = {}) {
  const t = { n: ++n, zone, x, z, shape, ...extra, seats: [] };
  TABLES.push(t);
  return t;
}

/* Banquette lounge: velvet sofa against the left wall + two tub armchairs. */
for (const z of [2.2, 5.2, 8.2, 11.2]) {
  const t = table("lounge", -15.6, z, "round", { r: 0.46 });
  t.seats.push(
    { x: -16.85, z: z - 0.5, yaw: Math.PI / 2, type: "sofa", label: "Sofa seat 1" },
    { x: -16.85, z: z + 0.5, yaw: Math.PI / 2, type: "sofa", label: "Sofa seat 2" },
    seat(t, -14.35, z - 0.52, "tub", "Seat 3"),
    seat(t, -14.35, z + 0.52, "tub", "Seat 4")
  );
}

/* Dining room: round walnut tables, four cane armchairs on the diagonals. */
for (const [x, z] of [[-10, 0.6], [-5.6, 0.6], [5.6, 0.6], [10, 0.6], [-10, 4.6], [-5.6, 4.6], [5.6, 4.6], [10, 4.6], [-7.8, 8.8]]) {
  const t = table("dining", x, z, "round", { r: 0.56 });
  [-135, -45, 45, 135].forEach((a, i) => {
    const r = (a * Math.PI) / 180;
    t.seats.push(seat(t, x + Math.sin(r) * 0.98, z + Math.cos(r) * 0.98, "cane", `Seat ${i + 1}`));
  });
}

/* Window tables: square tables along the glass, tub chairs. */
for (const x of [-15.2, -11.2, -7.2, -3.6, 3.6, 7.2, 11.2, 15.2]) {
  const z = -5.5;
  const t = table("window", x, z, "square", { s: 0.92 });
  [[0, -0.98], [0.98, 0], [0, 0.98], [-0.98, 0]].forEach(([dx, dz], i) => t.seats.push(seat(t, x + dx, z + dz, "tub", `Seat ${i + 1}`)));
}

/* Ocean terrace: teak tables either side of the pools. */
for (const z of [-10.6, -18.4]) {
  for (const x of [-14.6, -8.6, 8.6, 14.6]) {
    const t = table("terrace", x, z, "rect", { w: 1.6, d: 0.9 });
    [[-0.42, -0.8], [0.42, -0.8], [-0.42, 0.8], [0.42, 0.8]].forEach(([dx, dz], i) =>
      t.seats.push({ x: x + dx, z: z + dz, yaw: dz < 0 ? 0 : Math.PI, type: "teak", label: `Seat ${i + 1}` }));
  }
}

/* Sunset deck: candlelit two-tops on the sand. */
for (const x of [-16, -12, -8, -4, 4, 8, 12, 16]) {
  const z = -25.6;
  const t = table("deck", x, z, "square", { s: 0.74, outdoor: true });
  t.seats.push(
    { x: x - 0.68, z, yaw: Math.PI / 2, type: "teak", label: "Seat 1" },
    { x: x + 0.68, z, yaw: -Math.PI / 2, type: "teak", label: "Seat 2" }
  );
}

/* Beach cabanas: two sofas facing over a low table. */
for (const x of [-22.6, 22.6]) {
  const z = -21.3;
  const t = table("cabana", x, z, "low", { w: 1.3, d: 0.7 });
  [-0.78, 0, 0.78].forEach((dx, i) => t.seats.push({ x: x + dx, z: z + 1.02, yaw: Math.PI, type: "cabana", label: `Sofa seat ${i + 1}` }));
  [-0.78, 0, 0.78].forEach((dx, i) => t.seats.push({ x: x + dx, z: z - 1.02, yaw: 0, type: "cabana", label: `Sofa seat ${i + 4}` }));
}

/* The bar: one long counter, eight brass stools. */
{
  const t = table("bar", 11.2, 10.2, "bar", { w: 9.2, d: 0.8 });
  for (let i = 0; i < 8; i++) t.seats.push({ x: 7.2 + i * 1.14, z: 9.2, yaw: 0, type: "stool", label: `Stool ${i + 1}` });
}

for (const t of TABLES) t.seats.forEach((s, i) => { s.i = i; s.table = t; });
export const tableByN = Object.fromEntries(TABLES.map((t) => [t.n, t]));

/* Points of view for the "Photo views" menu: eye position + where to look. */
export const VIEWS = [
  { id: "entrance", name: "Entrance", pos: [0, 1.65, 25], look: [0, 2.6, 14] },
  { id: "hall", name: "Dining room", pos: [-10.5, 1.7, 12.6], look: [9, 1.3, 5] },
  { id: "sea", name: "Sea view", pos: [0, 1.65, 9.5], look: [0, 1.4, -30] },
  { id: "bar", name: "The bar", pos: [3.2, 1.65, 4.2], look: [13, 1.2, 11.6] },
  { id: "lounge", name: "Banquette lounge", pos: [-3.5, 1.7, -2.2], look: [-17, 1.6, 9.5] },
  { id: "terrace", name: "Ocean terrace", pos: [0, 1.65, -9.6], look: [-2, 1.1, -34] },
  { id: "deck", name: "Sunset deck", pos: [-19, 1.65, -23.4], look: [-2, 1.3, -36] },
  { id: "cabana", name: "Beach cabana", pos: [15.2, 1.7, -16.4], look: [23, 1.1, -21.6] }
];

/* Things you cannot walk through: [x0, z0, x1, z1]. */
export function colliders() {
  const { x0, x1, zSea, zFront, door, seaDoor } = HALL;
  const c = [
    [x0 - 0.4, zSea, x0, zFront + 0.6], [x1, zSea, x1 + 0.4, zFront + 0.6],           // side walls
    [x0, zFront, -door, zFront + 0.6], [door, zFront, x1, zFront + 0.6],                // front wall
    [x0, zSea - 0.15, -seaDoor, zSea + 0.15], [seaDoor, zSea - 0.15, x1, zSea + 0.15],  // glass
    [6.5, 9.75, 15.9, 10.7], [2.2, 12.9, 18, 14],                                       // bar + back bar
    [-18, 0.5, -16.5, 12.9],                                                              // banquette
    [-14.15, -15.95, -2.25, -12.45], [2.25, -15.95, 14.15, -12.45],                     // pools
    [-2.95, -7.55, -2.25, -6.85], [2.25, -7.55, 2.95, -6.85]                             // olive pots
  ];
  for (const x of [-17.2, -13.2, -9.2, -5.4, 5.4, 9.2, 13.2, 17.2]) c.push([x - 0.8, -7.7, x + 0.8, -7.5]); // jali
  for (const t of TABLES) {
    if (t.shape === "bar") continue;
    const hw = t.r ? t.r * 0.8 : (t.w || t.s) / 2;
    const hd = t.r ? t.r * 0.8 : (t.d || t.s) / 2;
    c.push([t.x - hw, t.z - hd, t.x + hw, t.z + hd]);
  }
  for (const x of [-22.6, 22.6]) c.push([x - 1.5, -21.3 - 1.6, x + 1.5, -21.3 + 1.6]);  // cabanas
  return c;
}
export const WALK_BOUNDS = [-70, -33.5, 70, 31];
