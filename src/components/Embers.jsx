import { useEffect, useRef } from "react";
import { reducedMotion } from "../lib.js";

/** Rising sparks. One pre-blurred glow sprite drawn many times (cheap), runs only while visible. */
export default function Embers({ count = 60 }) {
  const ref = useRef();
  useEffect(() => {
    const cv = ref.current;
    if (!cv || reducedMotion()) return;
    const ctx = cv.getContext("2d");
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const s = sprite.getContext("2d");
    const g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,240,180,1)");
    g.addColorStop(0.25, "rgba(255,170,60,.9)");
    g.addColorStop(1, "rgba(255,80,0,0)");
    s.fillStyle = g;
    s.fillRect(0, 0, 32, 32);

    let w = 0, h = 0, dpr = 1, raf = 0, visible = false, last = 0;
    const parts = [];
    const spawn = (p, fresh) => {
      p.x = Math.random() * w;
      p.y = fresh ? Math.random() * h : h + 10;
      p.vy = 20 + Math.random() * 60;
      p.vx = -10 + Math.random() * 20;
      p.size = 4 + Math.random() * 10;
      p.life = 0;
      p.max = 2.5 + Math.random() * 4;
      p.ph = Math.random() * 6;
      return p;
    };
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    for (let i = 0; i < count; i++) parts.push(spawn({}, true));
    const loop = (t) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.life += dt;
        p.y -= p.vy * dt;
        p.x += (p.vx + Math.sin(t / 600 + p.ph) * 18) * dt;
        if (p.life > p.max || p.y < -20) spawn(p, false);
        const a = Math.sin((p.life / p.max) * Math.PI);
        ctx.globalAlpha = a * 0.9;
        ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    });
    io.observe(cv);
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [count]);
  return <canvas className="embers" ref={ref} aria-hidden="true" />;
}
