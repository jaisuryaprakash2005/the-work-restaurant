/* Post-processing: render (4x MSAA) → bloom → tone map → colour grade + film. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

const Grade = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
    uWarm: { value: 0 }, uSat: { value: 1 }, uContrast: { value: 1 }, uLift: { value: 0 },
    uVignette: { value: 0.32 }, uGrain: { value: 0.035 }
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
    uniform float uWarm; uniform float uSat; uniform float uContrast; uniform float uLift;
    uniform float uVignette; uniform float uGrain;
    varying vec2 vUv;
    float rand( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
    void main() {
      vec3 c = texture2D( tDiffuse, vUv ).rgb;
      // light sharpen
      vec2 px = 1.0 / uRes;
      vec3 blur = ( texture2D( tDiffuse, vUv + vec2( px.x, 0.0 ) ).rgb + texture2D( tDiffuse, vUv - vec2( px.x, 0.0 ) ).rgb
                  + texture2D( tDiffuse, vUv + vec2( 0.0, px.y ) ).rgb + texture2D( tDiffuse, vUv - vec2( 0.0, px.y ) ).rgb ) * 0.25;
      c += ( c - blur ) * 0.35;
      // split toning: warm highlights, slightly cool shadows
      float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
      c += vec3( uWarm, uWarm * 0.35, -uWarm * 0.6 ) * smoothstep( 0.2, 0.9, l );
      c += vec3( -0.01, 0.0, 0.015 ) * ( 1.0 - smoothstep( 0.0, 0.35, l ) );
      // saturation and an S-curve
      c = mix( vec3( l ), c, uSat );
      c = ( c - 0.5 ) * uContrast + 0.5;
      c = c + uLift * ( 1.0 - c );
      // vignette and grain
      vec2 q = vUv - 0.5;
      c *= 1.0 - uVignette * dot( q, q ) * 1.6;
      c += ( rand( vUv * uRes + fract( uTime ) * 91.7 ) - 0.5 ) * uGrain;
      gl_FragColor = vec4( clamp( c, 0.0, 1.0 ), 1.0 );
    }`
};

export class Post {
  constructor(renderer, scene, camera) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(renderer, rt);
    this.render = new RenderPass(scene, camera);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.5, 0.55, 1.1);
    this.output = new OutputPass();
    this.grade = new ShaderPass(Grade);
    this.composer.addPass(this.render);
    this.composer.addPass(this.bloom);
    this.composer.addPass(this.output);
    this.composer.addPass(this.grade);
    this.renderer = renderer;
  }
  setSize(w, h, pr) {
    this.composer.setPixelRatio(pr);
    this.composer.setSize(w, h);
    this.grade.uniforms.uRes.value.set(w * pr, h * pr);
  }
  setMood(a, b, t) {
    const L = (x, y) => x + (y - x) * t;
    this.bloom.strength = L(a.bloom[0], b.bloom[0]);
    this.bloom.radius = L(a.bloom[1], b.bloom[1]);
    this.bloom.threshold = L(a.bloom[2], b.bloom[2]);
    const u = this.grade.uniforms;
    u.uWarm.value = L(a.grade.warm, b.grade.warm);
    u.uSat.value = L(a.grade.sat, b.grade.sat);
    u.uContrast.value = L(a.grade.contrast, b.grade.contrast);
    u.uLift.value = L(a.grade.lift, b.grade.lift);
  }
  draw(time) {
    this.grade.uniforms.uTime.value = time;
    this.composer.render();
  }
}
