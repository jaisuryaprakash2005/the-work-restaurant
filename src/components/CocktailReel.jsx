import { useEffect, useRef, useState } from "react";
import { DATA } from "../data.js";
import { img, money, pad, clamp, pageTop, useInView, useFrame, reducedMotion } from "../lib.js";

const WORDS = ["Wildly", "Seriously", "Deliciously"];
const REPS = 4;

/* ---------- typing headline ---------- */
function useTyping() {
  const [text, setText] = useState(WORDS[0]);
  useEffect(() => {
    if (reducedMotion()) return;
    let w = 0, i = WORDS[0].length, deleting = true, t;
    const step = () => {
      const word = WORDS[w];
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; w = (w + 1) % WORDS.length; }
      } else {
        i++;
      }
      setText(WORDS[w].slice(0, Math.max(0, i)));
      const done = !deleting && i >= WORDS[w].length;
      if (done) deleting = true;
      t = setTimeout(step, done ? 2200 : deleting ? 55 : 95);
      void word;
    };
    t = setTimeout(step, 2200);
    return () => clearTimeout(t);
  }, []);
  return text;
}

/* ---------- jelly ribbon: SVG text on a wavy path that reacts to the mouse ---------- */
function Ribbon({ active }) {
  const box = useRef();
  const path = useRef();
  const tp = useRef();
  const st = useRef({ off: 0, cycle: 0, mx: -9999, my: 0, pull: 0, t: 0 });

  useEffect(() => {
    const measure = () => {
      if (!tp.current) return;
      try { st.current.cycle = tp.current.getComputedTextLength() / REPS; } catch { /* not laid out yet */ }
    };
    document.fonts?.ready.then(measure);
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const el = box.current?.closest(".reel-pin");
    if (!el) return;
    const move = (e) => {
      const r = box.current.getBoundingClientRect();
      st.current.mx = e.clientX - r.left;
      st.current.my = e.clientY - r.top;
    };
    const leave = () => { st.current.mx = -9999; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  useFrame((dt) => {
    const s = st.current;
    const el = box.current;
    if (!el) return;
    const w = el.clientWidth, h = el.clientHeight;
    s.t += dt / 1000;
    const pts = [];
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const x = -60 + ((w + 120) * i) / n;
      let y = h / 2 + Math.sin(x / 260 + s.t * 1.1) * h * 0.13 + Math.sin(x / 120 - s.t * 1.7) * h * 0.04;
      const dx = x - s.mx;
      const f = Math.exp(-(dx * dx) / (2 * 140 * 140)); // mouse influence
      if (f > 0.01) y += (s.my - y) * 0.45 * f + Math.sin(dx / 30) * 10 * f;
      pts.push([x, y]);
    }
    // Catmull-Rom -> cubic Bézier
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    path.current.setAttribute("d", d);
    if (!s.cycle && tp.current) {
      try { s.cycle = tp.current.getComputedTextLength() / REPS; } catch { /* ignore */ }
    }
    if (s.cycle) {
      s.off = (s.off - dt * 0.09) % s.cycle;
      tp.current.setAttribute("startOffset", s.off.toFixed(1));
    }
  }, active && !reducedMotion());

  const words = Array.from({ length: REPS }, () => DATA.ribbon).flat();
  return (
    <div className="ribbon" ref={box} aria-hidden="true">
      <svg>
        <defs><path id="ribbonPath" ref={path} d="M-60,85 L3000,85" /></defs>
        <use href="#ribbonPath" className="ribbon-band" />
        <text className="ribbon-text" dy="12">
          <textPath href="#ribbonPath" ref={tp}>
            {words.map((w, i) => (
              <tspan key={i}>{w.toUpperCase()}<tspan className="dia">  ◆  </tspan></tspan>
            ))}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export default function CocktailReel() {
  const sec = useRef();
  const track = useRef();
  const bar = useRef();
  const countEl = useRef();
  const word = useTyping();
  const inView = useInView(sec, "100px");
  const m = useRef({ top: 0, span: 1, maxX: 0, x: 0, lastP: -1, lastIdx: -1 });
  const N = DATA.cocktails.length;

  // Measure once; re-measure only when the page size changes.
  useEffect(() => {
    const measure = () => {
      const t = track.current, s = sec.current;
      if (!t || !s) return;
      const maxX = Math.max(0, t.scrollWidth - innerWidth);
      const hold = innerHeight * 0.25;
      s.style.height = `${innerHeight + maxX + hold * 2}px`;
      m.current.top = pageTop(s);
      m.current.span = s.offsetHeight - innerHeight;
      m.current.hold = hold;
      m.current.maxX = maxX;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  useFrame(() => {
    const s = m.current;
    const usable = Math.max(1, s.span - s.hold * 2);
    const p = clamp((scrollY - s.top - s.hold) / usable, 0, 1);
    const target = -p * s.maxX;
    const diff = target - s.x;
    if (Math.abs(diff) < 0.3 && p === s.lastP) return; // nothing moved: skip the frame
    s.x += diff * 0.1;
    track.current.style.transform = `translate3d(${s.x.toFixed(1)}px,0,0)`;
    const wob = clamp(diff * 0.012, -7, 7);
    track.current.style.setProperty("--w", wob.toFixed(2) + "deg");
    if (p !== s.lastP) {
      s.lastP = p;
      bar.current.style.transform = `scaleX(${p})`;
      const idx = Math.min(N - 1, Math.floor(p * N));
      if (idx !== s.lastIdx) { s.lastIdx = idx; countEl.current.textContent = `${pad(idx + 1)} / ${pad(N)}`; }
    }
  }, inView);

  return (
    <section className="reel" id="cocktails" data-section="cocktails" ref={sec}>
      <div className="reel-pin">
        <Ribbon active={inView} />
        <h2 className="reel-head" aria-label="Wildly delicious">
          <span className="reel-type" aria-hidden="true"><span>{word}</span><i className="caret" /></span>
          <span className="reel-big">Delicious.</span>
        </h2>
        <div className="reel-track" ref={track}>
          {DATA.cocktails.map((c, i) => (
            <article className="ccard" key={c.name} style={{ "--r": `${[-4, 3, -3, 4][i % 4]}deg`, "--k": i % 2 ? -1 : 1 }}>
              <span className="ccard-num">{pad(i + 1)}</span>
              <div className="ccard-in">
                <img src={img(c.img)} alt={c.name} loading="lazy" />
                <h3 className="ccard-name">{c.name}</h3>
                <p className="ccard-notes"><span>{c.notes}</span><b>{money(c.price)}</b></p>
              </div>
            </article>
          ))}
        </div>
        <div className="reel-progress"><span>Scroll →</span><i><b ref={bar} /></i><span ref={countEl}>01 / {pad(N)}</span></div>
      </div>
    </section>
  );
}
