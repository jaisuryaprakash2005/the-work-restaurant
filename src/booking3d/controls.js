/* First-person camera: scroll-in intro, free walking with collisions, click to
   walk, sitting at a seat, and an orbiting floor-plan view. */
import * as THREE from "three";
import { colliders, WALK_BOUNDS } from "./layout.js";

const EYE = 1.65, SEATED = 1.18, R = 0.3;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const INTRO = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.7, 27), new THREE.Vector3(0, 1.68, 20), new THREE.Vector3(0, 1.66, 14.6), new THREE.Vector3(0.2, 1.65, 9.6)
]);
const INTRO_LOOK_A = new THREE.Vector3(0, 3.2, 14), INTRO_LOOK_B = new THREE.Vector3(0, 1.35, -30);
export const PLAN_CENTER = new THREE.Vector3(0, 0, -6);

export class Controls {
  constructor(camera) {
    this.camera = camera;
    camera.rotation.order = "YXZ";
    this.pos = new THREE.Vector3(0, 1.7, 27);
    this.yaw = 0; this.pitch = 0;
    this.mode = "intro";
    this.intro = 0; this.introGoal = 0;
    this.keys = new Set();
    this.boxes = colliders();
    this.tween = null;
    this.goal = null;
    this.plan = { theta: 0, phi: 0.62, r: 52 };
    this.beforePlan = null;
    this.onMode = () => {};
    this.introPose();
  }

  setMode(m) { if (this.mode !== m) { this.mode = m; this.onMode(m); } }

  /* ---------- poses ---------- */
  pose() { return { pos: this.pos.clone(), yaw: this.yaw, pitch: this.pitch }; }
  look(pos, target) {
    const d = target.clone().sub(pos);
    return { pos: pos.clone(), yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
  }
  tweenTo(p, dur = 1.2) {
    this.goal = null;
    return new Promise((done) => {
      this.tween = { from: this.pose(), to: p, t: 0, dur, done };
    });
  }
  introPose() {
    const k = ease(Math.min(1, this.intro));
    const p = INTRO.getPoint(k);
    const look = INTRO_LOOK_A.clone().lerp(INTRO_LOOK_B, THREE.MathUtils.smoothstep(k, 0.3, 0.92));
    const q = this.look(p, look);
    this.pos.copy(p); this.yaw = q.yaw; this.pitch = q.pitch;
  }
  skipIntro() {
    if (this.mode !== "intro") return;
    this.intro = this.introGoal = 1;
    this.introPose();
    this.setMode("walk");
  }

  /** Sit on a seat: eyes above the chair, looking across the table. */
  sitPose(t, s) {
    const dx = t.x - s.x, dz = t.z - s.z, d = Math.hypot(dx, dz) || 1;
    const back = s.type === "stool" ? 0.05 : 0.12;
    const eye = new THREE.Vector3(s.x - (dx / d) * back, s.type === "stool" ? 1.5 : SEATED, s.z - (dz / d) * back);
    const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw);
    const target = new THREE.Vector3(s.x + fx * 4, s.type === "stool" ? 1.25 : 0.85, s.z + fz * 4);
    return this.look(eye, target);
  }
  async sit(t, s) {
    this.skipIntro();
    if (this.mode === "plan") this.beforePlan = null;
    this.setMode("seated");
    await this.tweenTo(this.sitPose(t, s), 1.35);
  }
  async standUp() {
    const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    let p = this.pos.clone().addScaledVector(f, -0.75);
    p.y = EYE;
    p = this.resolve(p);
    this.setMode("walk");
    await this.tweenTo({ pos: p, yaw: this.yaw, pitch: -0.05 }, 0.7);
  }

  planPose() {
    const { theta, phi, r } = this.plan;
    const p = new THREE.Vector3(Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)).multiplyScalar(r).add(PLAN_CENTER);
    return this.look(p, PLAN_CENTER);
  }
  async enterPlan() {
    if (this.mode === "plan") return;
    this.skipIntro();
    this.beforePlan = { pose: this.pose(), mode: this.mode === "seated" ? "walk" : this.mode };
    if (this.beforePlan.mode === "walk" && this.mode === "seated") this.beforePlan.pose.pos.y = EYE;
    this.plan = { theta: 0, phi: 0.62, r: 52 };
    this.setMode("plan");
    await this.tweenTo(this.planPose(), 1.6);
  }
  async exitPlan() {
    if (this.mode !== "plan") return;
    const back = this.beforePlan || { pose: this.look(new THREE.Vector3(0, EYE, 9.5), new THREE.Vector3(0, 1.4, -30)) };
    this.setMode("walk");
    await this.tweenTo(back.pose, 1.5);
  }
  async view(v) {
    this.skipIntro();
    this.setMode("walk");
    await this.tweenTo(this.look(new THREE.Vector3(...v.pos), new THREE.Vector3(...v.look)), 1.6);
  }

  /* ---------- input ---------- */
  drag(dx, dy) {
    if (this.tween) return;
    if (this.mode === "plan") {
      this.plan.theta = THREE.MathUtils.clamp(this.plan.theta - dx * 0.005, -1.4, 1.4);
      this.plan.phi = THREE.MathUtils.clamp(this.plan.phi - dy * 0.004, 0.25, 1.2);
      const p = this.planPose(); this.pos.copy(p.pos); this.yaw = p.yaw; this.pitch = p.pitch;
      return;
    }
    if (this.mode === "intro") return;
    this.yaw += dx * 0.0042;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0036, -1.2, 1.2);
  }
  wheel(dy) {
    if (this.mode === "intro") { this.introGoal = THREE.MathUtils.clamp(this.introGoal + dy * 0.0011, 0, 1); return; }
    if (this.mode === "plan") {
      this.plan.r = THREE.MathUtils.clamp(this.plan.r + dy * 0.03, 24, 80);
      const p = this.planPose(); this.pos.copy(p.pos); this.yaw = p.yaw; this.pitch = p.pitch;
      return;
    }
    if (this.mode === "walk" && !this.tween) {
      const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      this.goal = null;
      this.pos.copy(this.resolve(this.pos.clone().addScaledVector(f, -dy * 0.004)));
    }
  }
  walkTo(point) {
    if (this.mode !== "walk") return;
    this.goal = new THREE.Vector3(point.x, EYE, point.z);
    this.stuck = 0;
  }

  /* ---------- collisions ---------- */
  resolve(p) {
    const [bx0, bz0, bx1, bz1] = WALK_BOUNDS;
    p.x = THREE.MathUtils.clamp(p.x, bx0, bx1);
    p.z = THREE.MathUtils.clamp(p.z, bz0, bz1);
    for (let it = 0; it < 3; it++) {
      for (const [x0, z0, x1, z1] of this.boxes) {
        const cx = THREE.MathUtils.clamp(p.x, x0, x1), cz = THREE.MathUtils.clamp(p.z, z0, z1);
        const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
        if (d2 >= R * R) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2), push = R - d;
          p.x += (dx / d) * push; p.z += (dz / d) * push;
        } else {
          // centre inside the box: leave by the nearest side
          const opts = [[p.x - x0 + R, -1, 0], [x1 - p.x + R, 1, 0], [p.z - z0 + R, 0, -1], [z1 - p.z + R, 0, 1]].sort((a, b) => a[0] - b[0]);
          p.x += opts[0][1] * opts[0][0]; p.z += opts[0][2] * opts[0][0];
        }
      }
    }
    return p;
  }

  /* ---------- per frame ---------- */
  update(dt) {
    const cam = this.camera;
    if (this.tween) {
      const tw = this.tween;
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      const e = ease(tw.t);
      this.pos.lerpVectors(tw.from.pos, tw.to.pos, e);
      this.yaw = tw.from.yaw + wrap(tw.to.yaw - tw.from.yaw) * e;
      this.pitch = tw.from.pitch + (tw.to.pitch - tw.from.pitch) * e;
      if (tw.t >= 1) { this.tween = null; tw.done(); }
    } else if (this.mode === "intro") {
      if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) this.introGoal = Math.min(1, this.introGoal + dt * 0.35);
      if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) this.introGoal = Math.max(0, this.introGoal - dt * 0.35);
      this.intro += (this.introGoal - this.intro) * Math.min(1, dt * 4);
      if (Math.abs(this.introGoal - this.intro) < 0.0005) this.intro = this.introGoal;
      this.introPose();
      if (this.intro >= 0.999) this.setMode("walk");
    } else if (this.mode === "walk") {
      const k = this.keys;
      const run = k.has("ShiftLeft") || k.has("ShiftRight");
      const speed = run ? 5.4 : 2.5;
      let fw = 0, st = 0;
      if (k.has("KeyW") || k.has("ArrowUp")) fw += 1;
      if (k.has("KeyS") || k.has("ArrowDown")) fw -= 1;
      if (k.has("KeyD")) st += 1;
      if (k.has("KeyA")) st -= 1;
      if (k.has("ArrowLeft")) this.yaw += dt * 1.8;
      if (k.has("ArrowRight")) this.yaw -= dt * 1.8;
      const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const rt = new THREE.Vector3(-f.z, 0, f.x);
      const mv = new THREE.Vector3();
      if (fw || st) { this.goal = null; mv.addScaledVector(f, fw).addScaledVector(rt, st).normalize().multiplyScalar(speed * dt); }
      else if (this.goal) {
        const d = this.goal.clone().sub(this.pos); d.y = 0;
        const L = d.length();
        if (L < 0.2) this.goal = null;
        else {
          mv.copy(d).normalize().multiplyScalar(Math.min(L, 2.6 * dt));
          const want = Math.atan2(-d.x, -d.z);
          this.yaw += wrap(want - this.yaw) * Math.min(1, dt * 3);
        }
      }
      if (mv.lengthSq()) {
        const before = this.pos.clone();
        this.pos.add(mv);
        this.resolve(this.pos);
        this.pos.y += (EYE - this.pos.y) * Math.min(1, dt * 8);
        if (this.goal && before.distanceTo(this.pos) < mv.length() * 0.2) { if (++this.stuck > 12) this.goal = null; }
      }
    }
    cam.position.copy(this.pos);
    cam.rotation.set(this.pitch, this.yaw, 0);
  }
}
