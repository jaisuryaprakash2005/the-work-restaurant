/* Day / Sunset / Night: sky dome, image-based lighting, sun or moon, lamps
   and colour grade. Skies load lazily: only the first mood loads at start. */
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

const BASE = `${import.meta.env.BASE_URL}booking3d/sky/`;
const deg = (d) => (d * Math.PI) / 180;
/* Where the sun (or moon) is painted in each sky photo: u across the equirect, and
   where we want it in the world (azimuth in the x-z plane, measured from +x). */
const SKY = {
  day: { u: 0.595, target: deg(-122) },
  sunset: { u: 0.534, target: deg(-68) },
  night: { u: 0.599, target: deg(-104) }
};
for (const k in SKY) SKY[k].rot = SKY[k].target - (SKY[k].u - 0.5) * Math.PI * 2;

export const MOODS = {
  day: {
    label: "Day", sunElev: 52, sunColor: 0xfff2de, sunI: 3.2, hemiSky: 0xcfe2ff, hemiGround: 0x9c8468, hemiI: 0.45,
    envI: 0.85, exposure: 0.95, lamps: 0.3, windows: 0.04, points: 0, skyGain: 1.05, glow: 3,
    bloom: [0.32, 0.5, 1.5], grade: { warm: 0.01, sat: 1.05, contrast: 1.05, lift: 0.0 }, fog: 0xcbd8e4, fogD: 0.0022
  },
  sunset: {
    label: "Sunset", sunElev: 13, sunColor: 0xffa35a, sunI: 2.8, hemiSky: 0xffc39a, hemiGround: 0x5a3f30, hemiI: 0.32,
    envI: 0.75, exposure: 1.05, lamps: 1.0, windows: 0.5, points: 9, skyGain: 1.15, glow: 4,
    bloom: [0.42, 0.5, 1.15], grade: { warm: 0.07, sat: 1.1, contrast: 1.08, lift: 0.01 }, fog: 0xe0a77d, fogD: 0.0026
  },
  night: {
    label: "Night", sunElev: 28, sunColor: 0x9cb2ff, sunI: 0.32, hemiSky: 0x33467a, hemiGround: 0x1d1610, hemiI: 0.16,
    envI: 0.22, exposure: 1.1, lamps: 1.35, windows: 1.2, points: 16, skyGain: 0.9, glow: 1.5,
    bloom: [0.6, 0.55, 1.0], grade: { warm: 0.02, sat: 1.0, contrast: 1.06, lift: 0.012 }, fog: 0x1a2236, fogD: 0.0035
  }
};

const skyVert = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = normalize( ( modelMatrix * vec4( position, 0.0 ) ).xyz );
    vec4 p = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    gl_Position = p.xyww;
  }`;
const skyFrag = /* glsl */`
  uniform sampler2D tA; uniform sampler2D tB;
  uniform float rotA; uniform float rotB; uniform float mixAB;
  uniform float gain; uniform vec3 sunDir; uniform float glow; uniform vec3 glowColor;
  varying vec3 vDir;
  vec3 sampleSky( sampler2D t, float rot, vec3 d ) {
    float th = atan( d.z, d.x ) - rot;
    float u = fract( th / 6.2831853 + 0.5 );
    float v = asin( clamp( d.y, -1.0, 1.0 ) ) / 3.14159265 + 0.5;
    float y = clamp( ( v - 0.45 ) / 0.55, 0.002, 0.998 );
    return texture2D( t, vec2( u, y ) ).rgb;
  }
  void main() {
    vec3 d = normalize( vDir );
    vec3 c = mix( sampleSky( tA, rotA, d ), sampleSky( tB, rotB, d ), mixAB ) * gain;
    float s = max( dot( d, sunDir ), 0.0 );
    c += glowColor * ( pow( s, 900.0 ) * glow * 6.0 + pow( s, 24.0 ) * glow * 0.06 );
    gl_FragColor = vec4( c, 1.0 );
    #include <colorspace_fragment>
  }`;

export class Moods {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.cache = {};
    this.current = null;
    this.onChange = () => {};

    const tl = new THREE.TextureLoader();
    this.tl = tl;
    this.hdr = new HDRLoader();

    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 24),
      new THREE.ShaderMaterial({
        vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, depthTest: true,
        uniforms: {
          tA: { value: null }, tB: { value: null }, rotA: { value: 0 }, rotB: { value: 0 }, mixAB: { value: 0 },
          gain: { value: 1 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: 0 }, glowColor: { value: new THREE.Color() }
        }
      })
    );
    this.dome.frustumCulled = false;
    this.dome.renderOrder = -10;
    this.dome.scale.setScalar(2000);
    scene.add(this.dome);

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    const sc = this.sun.shadow;
    sc.mapSize.set(2048, 2048);
    sc.camera.left = sc.camera.bottom = -26;
    sc.camera.right = sc.camera.top = 26;
    sc.camera.near = 1; sc.camera.far = 160;
    sc.bias = -0.0004; sc.normalBias = 0.035; sc.radius = 2.5;
    scene.add(this.sun, this.sun.target);
    this.sunDir = new THREE.Vector3();
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.3);
    scene.add(this.hemi);

    // warm fill from the pendants and string lights (no shadows)
    this.points = [[-8, 2.6, 2.6], [8, 2.6, 2.6], [0, 2.8, 8.5], [-15, 2.6, 6.8], [11, 2.7, 11.2], [0, 2.8, -5], [-10, 2.6, -24.5], [10, 2.6, -24.5]].map(([x, y, z]) => {
      const l = new THREE.PointLight(0xffb36b, 0, 16, 1.6);
      l.position.set(x, y, z);
      scene.add(l);
      return l;
    });
    scene.fog = new THREE.FogExp2(0xffffff, 0.002);
    this.state = null;
  }

  async load(id) {
    if (this.cache[id]) return this.cache[id];
    const [tex, hdr] = await Promise.all([
      this.tl.loadAsync(BASE + id + ".webp"),
      this.hdr.loadAsync(BASE + id + ".hdr")
    ]);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = this.pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
    return (this.cache[id] = { tex, env });
  }

  /** Snapshot of everything a mood sets, for blending. */
  params(id) {
    const m = MOODS[id], s = SKY[id];
    const el = deg(m.sunElev);
    return {
      id, m,
      dir: new THREE.Vector3(Math.cos(s.target) * Math.cos(el), Math.sin(el), Math.sin(s.target) * Math.cos(el)),
      sunColor: new THREE.Color(m.sunColor), sunI: m.sunI,
      hemiSky: new THREE.Color(m.hemiSky), hemiGround: new THREE.Color(m.hemiGround), hemiI: m.hemiI,
      envI: m.envI, exposure: m.exposure, lamps: m.lamps, windows: m.windows, points: m.points,
      skyGain: m.skyGain, glow: m.glow, bloom: m.bloom.slice(), grade: { ...m.grade },
      fog: new THREE.Color(m.fog), fogD: m.fogD, rot: s.rot
    };
  }

  /** Switch mood. `instant` skips the fade (first load). */
  async set(id, { instant = false, materials, post } = {}) {
    if (this.current === id && this.state) return;
    const res = await this.load(id);
    const from = this.state;
    const to = this.params(id);
    const u = this.dome.material.uniforms;
    this.current = id;
    if (instant || !from) {
      u.tA.value = res.tex; u.rotA.value = to.rot; u.tB.value = res.tex; u.rotB.value = to.rot; u.mixAB.value = 0;
      this.scene.environment = res.env;
      this.scene.environmentRotation.y = -to.rot;
      this.apply(to, to, 1, materials, post);
      this.state = to;
      this.onChange(id);
      return;
    }
    u.tB.value = res.tex; u.rotB.value = to.rot;
    const t0 = performance.now(), dur = 1400;
    let swapped = false;
    this.onChange(id);
    await new Promise((done) => {
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        u.mixAB.value = e;
        if (!swapped && k > 0.5) { this.scene.environment = res.env; this.scene.environmentRotation.y = -to.rot; swapped = true; }
        this.apply(from, to, e, materials, post);
        if (k < 1) requestAnimationFrame(step);
        else { u.tA.value = res.tex; u.rotA.value = to.rot; u.mixAB.value = 0; done(); }
      };
      step();
    });
    this.state = to;
  }

  apply(a, b, t, M, post) {
    const L = (x, y) => x + (y - x) * t;
    this.sunDir.copy(a.dir).lerp(b.dir, t).normalize();
    this.sun.color.copy(a.sunColor).lerp(b.sunColor, t);
    this.sun.intensity = L(a.sunI, b.sunI);
    this.hemi.color.copy(a.hemiSky).lerp(b.hemiSky, t);
    this.hemi.groundColor.copy(a.hemiGround).lerp(b.hemiGround, t);
    this.hemi.intensity = L(a.hemiI, b.hemiI);
    this.scene.environmentIntensity = L(a.envI, b.envI);
    this.renderer.toneMappingExposure = L(a.exposure, b.exposure);
    for (const p of this.points) p.intensity = L(a.points, b.points);
    const u = this.dome.material.uniforms;
    u.gain.value = L(a.skyGain, b.skyGain);
    u.glow.value = L(a.glow, b.glow);
    u.glowColor.value.copy(this.sun.color);
    u.sunDir.value.copy(this.sunDir);
    this.scene.fog.color.copy(a.fog).lerp(b.fog, t);
    this.scene.fog.density = L(a.fogD, b.fogD);
    const lamps = L(a.lamps, b.lamps), windows = L(a.windows, b.windows);
    if (M) {
      for (const m of M.lamps) {
        if (m.userData.base === undefined) m.userData.base = m.emissiveIntensity;
        m.emissiveIntensity = m.userData.base * lamps;
      }
      for (const m of M.windows) m.emissiveIntensity = windows;
    }
    if (post) post.setMood(a, b, t);
  }

  /** Keep the sun's shadow box centred near the camera, snapped to texels. */
  follow(camera) {
    const target = camera.position.clone();
    const fwd = new THREE.Vector3();
    camera.getWorldDirection(fwd);
    fwd.y = 0; fwd.normalize();
    target.addScaledVector(fwd, 12);
    target.y = 0;
    const texel = 52 / 2048;
    target.x = Math.round(target.x / texel) * texel;
    target.z = Math.round(target.z / texel) * texel;
    this.sun.target.position.copy(target);
    this.sun.position.copy(target).addScaledVector(this.sunDir, 80);
    this.dome.position.copy(camera.position);
  }
}
