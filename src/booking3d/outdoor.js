/* Everything outside the hall: terrace and pools, sand, sea, the deck with its
   string lights, cabanas, palms, the entrance, the street and its neighbours. */
import * as THREE from "three";
import { Batch, box, cyl, plane, mat } from "./geo.js";
import { HALL } from "./layout.js";
import { palmKit, oliveKit, pottedKit, pottedOliveKit } from "./plants.js";
import { facadeTextures } from "./textures.js";

const PI = Math.PI;
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967296;
}
const SHORE_Z = -34.6;

/** Water: standard PBR material with two scrolling normal maps (world-space) and a foam line. */
export function waterMaterial(M, { color, foam = false, opacity = 1, scale = 0.12, roughness = 0.06 }) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness, metalness: 0, normalMap: M.water, normalScale: new THREE.Vector2(0.6, 0.6),
    transparent: opacity < 1, opacity, envMapIntensity: 1.1
  });
  m.userData.time = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = m.userData.time;
    sh.uniforms.uScale = { value: scale };
    sh.uniforms.uShore = { value: SHORE_Z };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nuniform float uTime; uniform float uScale; uniform float uShore;")
      .replace("#include <normal_fragment_maps>", `
        vec2 wuv = vWPos.xz * uScale;
        vec3 n1 = texture2D( normalMap, wuv + vec2( uTime * 0.021, uTime * 0.013 ) ).xyz * 2.0 - 1.0;
        vec3 n2 = texture2D( normalMap, wuv * 1.9 + vec2( -uTime * 0.017, uTime * 0.026 ) ).xyz * 2.0 - 1.0;
        vec3 mapN = normalize( vec3( (n1.xy + n2.xy) * normalScale, n1.z * n2.z ) );
        normal = normalize( tbn * mapN );
      `)
      .replace("#include <color_fragment>", `#include <color_fragment>
        ${foam ? `
        float wave = sin( vWPos.x * 0.35 + uTime * 0.9 ) * 0.35 + sin( vWPos.x * 0.11 - uTime * 0.5 ) * 0.6 + sin( uTime * 0.6 ) * 0.5;
        float e = ( uShore - vWPos.z ) + wave;            // metres out to sea from the waterline
        float band = smoothstep( -0.4, 0.3, e ) * smoothstep( 3.2, 0.5, e );
        float speck = texture2D( normalMap, vWPos.xz * 0.35 + uTime * 0.02 ).r;
        float f = clamp( band * ( 0.45 + speck * 0.9 ), 0.0, 1.0 );
        diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.8, 1.15, 1.1 ) + vec3( 0.03, 0.1, 0.09 ), smoothstep( 14.0, 0.0, e ) * 0.7 );
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.93, 0.95, 0.94 ), f );
        ` : ""}`);
  };
  return m;
}

export function buildOutdoor(M, scene) {
  const group = new THREE.Group();
  group.name = "outdoor";
  scene.add(group);
  const B = new Batch();
  const r = rng(42);
  const zS = HALL.zSea;
  const animated = [];

  /* ---------- terrace floor with two pool cut-outs ---------- */
  const pools = [[-14, -2.4], [2.4, 14]];
  const pz0 = 12.6, pz1 = 15.8; // shape y = -world z
  const s = new THREE.Shape();
  s.moveTo(-20, -zS); s.lineTo(20, -zS); s.lineTo(20, 21); s.lineTo(-20, 21); s.lineTo(-20, -zS);
  for (const [a, b] of pools) {
    const h = new THREE.Path();
    h.moveTo(a, pz0); h.lineTo(a, pz1); h.lineTo(b, pz1); h.lineTo(b, pz0); h.lineTo(a, pz0);
    s.holes.push(h);
  }
  B.add(new THREE.ShapeGeometry(s), M.terrace, mat(0, 0, 0, -PI / 2), { cast: false });
  B.add(box(40.6, 0.3, 0.4), M.paving, mat(0, -0.1, -21.1));
  for (const sx of [-1, 1]) B.add(box(0.4, 0.3, 13.4), M.paving, mat(sx * 20.1, -0.1, -14.5));
  const poolWater = waterMaterial(M, { color: 0x2fb9c6, opacity: 0.82, scale: 0.22 });
  animated.push(poolWater);
  for (const [a, b] of pools) {
    const w = b - a, cx = (a + b) / 2, cz = -(pz0 + pz1) / 2, d = pz1 - pz0;
    B.add(plane(w, d), M.tile, mat(cx, -1.1, cz, -PI / 2), { cast: false });
    B.add(box(w, 1.1, 0.05), M.tile, mat(cx, -0.55, -pz0 + 0.025));
    B.add(box(w, 1.1, 0.05), M.tile, mat(cx, -0.55, -pz1 - 0.025));
    B.add(box(0.05, 1.1, d), M.tile, mat(a - 0.025, -0.55, cz));
    B.add(box(0.05, 1.1, d), M.tile, mat(b + 0.025, -0.55, cz));
    // coping
    B.add(box(w + 0.5, 0.06, 0.25), M.paving, mat(cx, 0.03, -pz0 + 0.125));
    B.add(box(w + 0.5, 0.06, 0.25), M.paving, mat(cx, 0.03, -pz1 - 0.125));
    B.add(box(0.25, 0.06, d), M.paving, mat(a - 0.125, 0.03, cz));
    B.add(box(0.25, 0.06, d), M.paving, mat(b + 0.125, 0.03, cz));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(w, d), poolWater);
    water.rotation.x = -PI / 2;
    water.position.set(cx, -0.1, cz);
    water.renderOrder = 1;
    group.add(water);
  }
  // teak boards across the centre walkway
  B.add(box(4.8, 0.04, 3.6), M.deck, mat(0, 0.02, -14.2));

  /* ---------- sand and sea ---------- */
  // a grid with lines on the terrace edge, so the sand can drop away under the terrace and pools
  const xs = [...new Set([...Array.from({ length: 121 }, (_, i) => -300 + i * 5), -20.5, 20.5])].sort((a, b) => a - b);
  const zs = [...new Set([...Array.from({ length: 71 }, (_, i) => 10 - i * 2), -21.4])].sort((a, b) => b - a);
  const pos = [], uvs = [], idx = [];
  for (const z of zs) for (const x of xs) {
    const under = Math.abs(x) < 20.5 && z > -21.4;
    const y = under ? -2 : z > -33 ? -0.08 : -0.08 - (-33 - z) * 0.075;
    pos.push(x, y, z); uvs.push(x, -z);
  }
  const W = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const sand = new THREE.BufferGeometry();
  sand.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  sand.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  sand.setIndex(idx);
  sand.computeVertexNormals();
  B.add(sand, M.sand, mat(), { cast: false });
  const sea = waterMaterial(M, { color: 0x1d5c6e, foam: true, scale: 0.05, roughness: 0.16 });
  animated.push(sea);
  const seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(6000, 3000, 1, 1), sea);
  seaMesh.rotation.x = -PI / 2;
  seaMesh.position.set(0, -0.2, -1500 - 26);
  seaMesh.receiveShadow = true;
  group.add(seaMesh);

  /* ---------- paving around the building, promenade, road ---------- */
  B.add(plane(182, 29), M.paving, mat(-18.4 - 91, 0, 6.5, -PI / 2), { cast: false });
  B.add(plane(182, 29), M.paving, mat(18.4 + 91, 0, 6.5, -PI / 2), { cast: false });
  B.add(plane(36.8, 6.6), M.paving, mat(0, 0, 17.7, -PI / 2), { cast: false });
  B.add(plane(400, 8), M.asphalt, mat(0, -0.04, 25, -PI / 2), { cast: false });
  B.add(plane(400, 5), M.paving, mat(0, 0, 31.5, -PI / 2), { cast: false });
  for (const z of [21, 29]) B.add(box(400, 0.14, 0.22), M.paving, mat(0, 0.02, z));
  const white = new THREE.MeshStandardMaterial({ color: 0xe8e6df, roughness: 0.8 });
  for (let x = -196; x < 200; x += 6) if (Math.abs(x) > 5) B.add(plane(3, 0.14), white, mat(x, -0.03, 25, -PI / 2), { cast: false });
  for (let i = -5; i <= 5; i++) B.add(plane(0.45, 7.2), white, mat(i * 0.9, -0.03, 25, -PI / 2), { cast: false });
  // street lamps along the promenade
  for (let x = -90; x <= 90; x += 12) {
    B.add(cyl(0.07, 0.1, 5, 8), M.black, mat(x, 2.5, 20.4));
    B.add(box(0.9, 0.06, 0.12), M.black, mat(x, 5, 20.1));
    B.add(box(0.36, 0.12, 0.3), M.black, mat(x, 4.95, 19.7));
    B.add(box(0.3, 0.02, 0.24), M.streetLamp, mat(x, 4.88, 19.7), { cast: false, receive: false });
  }

  /* ---------- entrance: sign, canopy, plants ---------- */
  const zF = HALL.zFront + 0.53;
  B.add(box(5.6, 1.4, 0.16), M.walnutDark, mat(0, 4.15, zF + 0.02));
  B.add(new THREE.PlaneGeometry(5.2, 1.1), M.sign, mat(0, 4.15, zF + 0.11), { cast: false });
  B.add(box(5.4, 0.16, 1.8), M.walnutDark, mat(0, 3.42, zF + 0.85));
  B.add(box(5.2, 0.02, 0.05), M.led, mat(0, 3.33, zF + 1.6), { cast: false, receive: false });
  B.add(box(0.05, 0.02, 1.6), M.led, mat(-2.55, 3.33, zF + 0.85), { cast: false, receive: false });
  B.add(box(0.05, 0.02, 1.6), M.led, mat(2.55, 3.33, zF + 0.85), { cast: false, receive: false });
  for (const sx of [-1, 1]) {
    pottedKit(M, 11 + sx, 1.5).place(B, mat(sx * 3.4, 0, zF + 0.7));
    pottedKit(M, 19 + sx, 1.1).place(B, mat(sx * 4.4, 0, zF + 0.5));
    B.add(box(0.12, 0.5, 0.12), M.brass, mat(sx * 2.3, 2.3, zF + 0.1));
    B.add(box(0.08, 0.3, 0.02), M.shade, mat(sx * 2.3, 2.3, zF + 0.17), { cast: false, receive: false });
  }

  /* ---------- plants inside the hall ---------- */
  pottedOliveKit(M, 5).place(B, mat(-2.6, 0, zS + 0.8));
  pottedOliveKit(M, 6).place(B, mat(2.6, 0, zS + 0.8));
  pottedOliveKit(M, 7).place(B, mat(-17, 0, -1.2));
  pottedKit(M, 12, 1.3).place(B, mat(17.2, 0, 7.6));
  pottedKit(M, 13, 1.2).place(B, mat(-17.2, 0, 13.2));
  pottedKit(M, 14, 1.2).place(B, mat(3.0, 0, 13.4));

  /* ---------- terrace umbrellas ---------- */
  const canopy = new THREE.ConeGeometry(2.1, 0.55, 4, 1, true);
  for (const z of [-10.6, -18.4]) for (const x of [-14.6, -8.6, 8.6, 14.6]) {
    const px = x + Math.sign(x) * 1.05; // pole at the outer end so it never blocks a diner
    B.add(cyl(0.035, 0.035, 2.6, 10), M.black, mat(px, 1.3, z));
    B.add(canopy, M.umbrella, mat(px, 2.62, z, 0, PI / 4));
  }
  for (const sx of [-1, 1]) for (const z of [-9.4, -19.8]) pottedKit(M, 30 + z, 1.4).place(B, mat(sx * 19.2, 0, z));

  /* ---------- sunset deck: posts, string lights, bollards ---------- */
  const bulb = new THREE.SphereGeometry(0.05, 8, 6);
  for (const z of [-23.4, -27.8]) {
    const posts = [-19, -13, -7, 7, 13, 19];
    for (const x of posts) B.add(cyl(0.06, 0.07, 3.6, 8), M.teak, mat(x, 1.75, z));
    for (let i = 0; i < posts.length - 1; i++) {
      const a = posts[i], b = posts[i + 1];
      if (b - a > 10) continue;
      const pts = [];
      for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(new THREE.Vector3(a + (b - a) * t, 3.5 - Math.sin(t * PI) * 0.45, z)); }
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.008, 4), M.black, null, { cast: false, receive: false });
      for (let k = 1; k < 8; k++) { const t = k / 8; B.add(bulb, M.bulb, mat(a + (b - a) * t, 3.5 - Math.sin(t * PI) * 0.45 - 0.08, z), { cast: false, receive: false }); }
    }
  }
  // the centre walkway to the sea, lined with bollards
  for (let z = -22; z >= -31; z -= 2.2) for (const sx of [-1, 1]) {
    B.add(cyl(0.07, 0.07, 0.7, 10), M.black, mat(sx * 1.3, 0.27, z));
    B.add(cyl(0.065, 0.065, 0.06, 10), M.streetLamp, mat(sx * 1.3, 0.6, z), { cast: false, receive: false });
  }

  /* ---------- beach cabanas ---------- */
  for (const cx of [-22.6, 22.6]) {
    const cz = -21.3;
    B.add(box(3.8, 0.14, 3.9), M.deck, mat(cx, 0.0, cz));
    for (const [dx, dz] of [[-1.8, -1.85], [1.8, -1.85], [-1.8, 1.85], [1.8, 1.85]]) {
      B.add(cyl(0.07, 0.07, 2.8, 8), M.teak, mat(cx + dx, 1.4, cz + dz));
      // gathered curtain at each post
      const g = new THREE.PlaneGeometry(0.7, 2.6, 14, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.05);
      g.computeVertexNormals();
      B.add(g, M.linen, mat(cx + dx * 0.93, 1.45, cz + dz * 0.93, 0, dx * dz > 0 ? PI / 4 : -PI / 4));
    }
    B.add(box(3.9, 0.1, 4.0), M.linen, mat(cx, 2.85, cz));
    B.add(box(3.9, 0.35, 0.03), M.linen, mat(cx, 2.65, cz + 2.0));
    B.add(box(3.9, 0.35, 0.03), M.linen, mat(cx, 2.65, cz - 2.0));
    for (const sz of [-1, 1]) {
      B.add(box(2.6, 0.36, 0.72), M.linen, mat(cx, 0.25, cz + sz * 1.12));
      B.add(box(2.6, 0.5, 0.2), M.linen, mat(cx, 0.6, cz + sz * 1.42));
      for (let i = -1; i <= 1; i++) B.add(box(0.8, 0.12, 0.62), M.cushion, mat(cx + i * 0.84, 0.49, cz + sz * 1.08));
      B.add(box(0.4, 0.36, 0.14), M.velvetMustard, mat(cx - 0.9, 0.72, cz + sz * 1.3, 0, 0.2, 0));
      B.add(box(0.4, 0.36, 0.14), M.velvetOlive, mat(cx + 0.9, 0.72, cz + sz * 1.3, 0, -0.2, 0));
    }
    // lanterns
    for (const dx of [-1.2, 1.2]) B.add(new THREE.SphereGeometry(0.09, 10, 8), M.bulb, mat(cx + dx, 2.55, cz), { cast: false, receive: false });
  }

  /* ---------- palms and olive trees ---------- */
  const palms = [0, 1, 2, 3].map((i) => palmKit(M, 100 + i, 7 + i * 1.1));
  const olive = oliveKit(M, 9, 1.3);
  const placePalm = (x, z, i) => palms[i % palms.length].place(B, mat(x, -0.05, z, 0, r() * PI * 2));
  let pi = 0;
  for (const sx of [-1, 1]) {
    for (const z of [-9.5, -14.5, -26.5, -30.5]) placePalm(sx * (21.6 + r() * 4), z + r() * 1.5, pi++);
    for (const z of [-4, 4, 11]) placePalm(sx * (21 + r() * 3), z, pi++);
  }
  for (let x = -90; x <= 90; x += 9) if (Math.abs(x) > 28) placePalm(x + r() * 3, -21 - r() * 7, pi++);
  for (let x = -84; x <= 84; x += 14) if (Math.abs(x) > 6) placePalm(x + 5, 19.6, pi++);
  for (const [x, z] of [[-10, -30.5], [10.5, -30], [-26, -28], [27, -29]]) olive.place(B, mat(x, -0.08, z, 0, r() * PI));

  /* ---------- the public beach on either side: umbrellas and loungers ---------- */
  const brolly = new THREE.ConeGeometry(1.5, 0.5, 10, 1, true);
  for (let x = -150; x <= 150; x += 7) {
    if (Math.abs(x) < 32) continue;
    for (const z of [-25.5, -30]) {
      const ox = x + (z < -28 ? 3.5 : 0);
      B.add(cyl(0.03, 0.03, 2.3, 6), M.steel, mat(ox, 1.1, z));
      B.add(brolly, M.linen, mat(ox, 2.3, z));
      for (const dx of [-0.8, 0.8]) {
        B.add(box(0.62, 0.12, 1.85), M.linen, mat(ox + dx, 0.32, z - 1.2));
        B.add(box(0.62, 0.05, 0.6), M.linen, mat(ox + dx, 0.48, z - 0.4, -0.7));
      }
    }
  }

  /* ---------- hotels and cafés ---------- */
  const facadeMats = [0, 1, 2].map((i) => {
    const { map, emissiveMap } = facadeTextures(10 + i, [[234, 226, 210], [214, 205, 190], [240, 232, 220]][i]);
    map.repeat.set(1 / 24, 1 / 48); emissiveMap.repeat.copy(map.repeat);
    const m = new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0.15, roughness: 0.75 });
    M.windows.push(m);
    return m;
  });
  const roof = new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.9 });
  for (const sx of [-1, 1]) {
    let x = 34;
    while (x < 170) {
      const w = 16 + r() * 10, d = 14 + r() * 8, hgt = 22 + r() * 40;
      const z = -4 + r() * 10;
      const m = facadeMats[Math.floor(r() * 3)];
      B.add(box(w, hgt, d), m, mat(sx * (x + w / 2), hgt / 2, z));
      B.add(box(w + 0.4, 0.5, d + 0.4), roof, mat(sx * (x + w / 2), hgt + 0.25, z));
      x += w + 6 + r() * 8;
    }
  }
  // cafés across the road
  const shopWalls = [0xe6d3b8, 0xd9c7ae, 0xefe2cc, 0xcdb79b].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
  for (let x = -120; x < 120;) {
    const w = 9 + r() * 6, hgt = 6.5 + r() * 3.5;
    B.add(box(w, hgt, 9), shopWalls[Math.floor(r() * 4)], mat(x + w / 2, hgt / 2, 38.5));
    B.add(plane(w - 1.4, 2.6), M.shop, mat(x + w / 2, 1.5, 33.98, 0, PI), { cast: false });
    const aw = new THREE.PlaneGeometry(w - 1, 1.8);
    B.add(aw, r() < 0.5 ? M.awningRed : M.awningGreen, mat(x + w / 2, 3.2, 33.2, -0.55, PI));
    for (let i = 0; i < Math.floor(w / 3); i++) {
      const tx = x + 1.5 + i * 3;
      B.add(cyl(0.3, 0.3, 0.03, 12), M.steel, mat(tx, 0.74, 32.3));
      B.add(cyl(0.02, 0.02, 0.74, 6), M.black, mat(tx, 0.37, 32.3));
    }
    x += w + 0.3;
  }
  // a hotel tower across the road too
  for (const [x, w, hgt] of [[-70, 22, 46], [60, 26, 38], [-150, 20, 52], [140, 24, 44]]) {
    B.add(box(w, hgt, 16), facadeMats[1], mat(x, hgt / 2, 52));
  }

  B.build(group);
  return { group, animated };
}
