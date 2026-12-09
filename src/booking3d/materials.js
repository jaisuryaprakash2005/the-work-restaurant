/* Every material in the venue, made once and shared. */
import * as THREE from "three";
import {
  pbr, tex, jaliTexture, caneTexture, weaveTexture, slatTexture, rattanTexture, inlayTexture,
  signTexture, awningTexture, leafCardTexture, frondTexture, ringTexture
} from "./textures.js";

const std = (o) => new THREE.MeshStandardMaterial(o);

export function makeMaterials() {
  const M = {};
  /* surfaces */
  M.floor = std({ ...pbr("floor", { rough: true, tile: 3.2 }), color: 0xb7a48e, roughness: 1 });
  M.plaster = std({ ...pbr("plaster", { tile: 3 }), color: 0xf3e3c8, roughness: 0.96 });
  M.plasterOut = std({ ...pbr("plaster", { tile: 3 }), color: 0xe9dcc6, roughness: 0.96 });
  M.walnut = std({ ...pbr("walnut", { rough: true, tile: 1.4 }), color: 0x8a5634, roughness: 0.85 });
  M.walnutDark = std({ ...pbr("walnut", { rough: true, tile: 1.4 }), color: 0x5b3520, roughness: 0.85 });
  M.terrace = std({ ...pbr("terrace", { rough: true, tile: 2.4 }), color: 0xf0e4cf, roughness: 0.9 });
  M.deck = std({ ...pbr("deck", { rough: true, tile: 1.6 }), color: 0xc9946a, roughness: 0.9 });
  M.teak = std({ ...pbr("deck", { rough: true, tile: 0.9 }), color: 0xd8a070, roughness: 0.8 });
  M.sand = std({ ...pbr("sand", { tile: 4 }), color: 0xf2d9b0, roughness: 1 });
  M.facade = std({ ...pbr("facade", { tile: 2.2 }), color: 0xd9c2a2, roughness: 1 });
  M.asphalt = std({ ...pbr("asphalt", { tile: 6 }), color: 0x8c8c8c, roughness: 0.95 });
  M.paving = std({ ...pbr("terrace", { rough: true, tile: 1.2 }), color: 0xcfc2ae, roughness: 0.95 });

  /* fabrics */
  const velvet = (color) => new THREE.MeshPhysicalMaterial({ ...pbr("velvet", { tile: 0.6 }), color, roughness: 0.85, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(color).offsetHSL(0, -0.1, 0.25) });
  M.velvetRust = velvet(0xa9502e);
  M.velvetOlive = velvet(0x7a7434);
  M.velvetMustard = velvet(0xc89a45);
  M.cushion = std({ ...pbr("linen", { tile: 0.5 }), color: 0xe2c58f, roughness: 0.95 });
  M.linen = std({ ...pbr("linen", { tile: 0.6 }), color: 0xf4efe4, roughness: 0.95, side: THREE.DoubleSide });
  M.leather = std({ ...pbr("leather", { tile: 0.5 }), color: 0xb4583a, roughness: 0.6 });
  M.umbrella = std({ ...pbr("linen", { tile: 0.8 }), color: 0x5a4a3c, roughness: 0.95, side: THREE.DoubleSide });

  /* metals, glass, ceramics */
  M.brass = std({ color: 0xc9a157, metalness: 1, roughness: 0.32 });
  M.steel = std({ color: 0xd6d6d6, metalness: 1, roughness: 0.25 });
  M.black = std({ color: 0x15120f, roughness: 0.5 });
  M.ceramic = std({ color: 0xf6f2ea, roughness: 0.3 });
  M.terracotta = std({ color: 0xa85a36, roughness: 0.9 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide });
  M.wineGlass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 0.9, side: THREE.DoubleSide });
  M.bottleAmber = std({ color: 0x9a5418, roughness: 0.15, transparent: true, opacity: 0.85, emissive: 0x5a2a08, emissiveIntensity: 0.5 });
  M.bottleGreen = std({ color: 0x2f5a2a, roughness: 0.15, transparent: true, opacity: 0.85, emissive: 0x10260c, emissiveIntensity: 0.5 });
  M.bottleClear = std({ color: 0xe8e2d0, roughness: 0.1, transparent: true, opacity: 0.6, emissive: 0x3a3020, emissiveIntensity: 0.5 });
  M.tile = std({ color: 0x3fb3c1, roughness: 0.35 });

  /* patterns */
  const jali = jaliTexture();
  jali.repeat.set(1 / 1.6, 1 / 3.6);
  M.jali = std({ map: jali, alphaTest: 0.5, color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide });
  const cane = caneTexture();
  cane.repeat.set(4, 4);
  M.cane = std({ map: cane, alphaTest: 0.5, roughness: 0.75, side: THREE.DoubleSide });
  M.rattan = std({ map: rattanTexture(), color: 0xe8c690, roughness: 0.8, side: THREE.DoubleSide });
  M.rattan.map.repeat.set(2, 1.5);
  const weave = weaveTexture();
  weave.repeat.set(5, 3);
  M.weave = std({ map: weave, alphaTest: 0.4, color: 0xf0c07a, emissive: 0xffa24a, emissiveMap: weave, emissiveIntensity: 0.6, roughness: 0.9, side: THREE.DoubleSide });
  const slats = slatTexture();
  slats.repeat.set(1 / 4, 1);
  M.slats = std({ map: slats, color: 0xc08a5c, roughness: 0.9 });
  M.inlay = std({ map: inlayTexture(), roughness: 0.6 });
  M.inlay.map.repeat.set(1 / 1.6, 1 / 1.6);
  M.sign = std({ map: signTexture(), roughness: 0.7, emissive: 0xffd9a0, emissiveMap: null, emissiveIntensity: 0 });
  M.awningRed = std({ map: awningTexture("#a8322c", "#f1e6d2"), roughness: 0.9, side: THREE.DoubleSide });
  M.awningGreen = std({ map: awningTexture("#2f5b46", "#efe6d4"), roughness: 0.9, side: THREE.DoubleSide });
  M.olive = std({ map: leafCardTexture({ seed: 4, color: [110, 120, 78] }), alphaTest: 0.5, roughness: 0.85, side: THREE.DoubleSide });
  M.olive.map.colorSpace = THREE.SRGBColorSpace;
  M.foliage = std({ map: leafCardTexture({ seed: 8, color: [60, 110, 50], long: 1.6 }), alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide });
  M.frond = std({ map: frondTexture(), alphaTest: 0.45, roughness: 0.8, side: THREE.DoubleSide });
  M.trunk = std({ color: 0x8a7458, roughness: 1, map: slatTexture([140, 118, 92]) });
  M.trunk.map.repeat.set(1, 6);
  M.bark = std({ color: 0x6e5a45, roughness: 1 });

  /* light sources: their emissiveIntensity follows the mood */
  M.bulb = std({ color: 0x000000, emissive: 0xffc27a, emissiveIntensity: 4 });
  M.shade = std({ color: 0xf6e7cc, emissive: 0xffd9a0, emissiveIntensity: 1.6, roughness: 0.8, side: THREE.DoubleSide });
  M.tableShade = std({ color: 0xf6e7cc, emissive: 0xffd9a0, emissiveIntensity: 0.55, roughness: 0.8, side: THREE.DoubleSide });
  M.flame = std({ color: 0x000000, emissive: 0xffa040, emissiveIntensity: 6 });
  M.led = std({ color: 0x000000, emissive: 0xffe0b0, emissiveIntensity: 3 });
  M.niche = std({ color: 0x3a2412, emissive: 0xffa95a, emissiveIntensity: 1.2, roughness: 0.9 });
  M.shop = std({ color: 0x000000, emissive: 0xffd7a0, emissiveIntensity: 1.2 });
  M.streetLamp = std({ color: 0x000000, emissive: 0xfff0d0, emissiveIntensity: 3 });

  /* availability rings (floor plan and hover) */
  const ring = ringTexture();
  M.ringTex = ring;
  M.lamps = [M.bulb, M.shade, M.tableShade, M.flame, M.led, M.niche, M.shop, M.streetLamp, M.weave];
  M.windows = [];
  M.water = tex("tex/water_nor.webp", { srgb: false });
  return M;
}
