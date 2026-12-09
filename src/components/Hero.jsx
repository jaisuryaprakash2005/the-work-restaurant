import { useEffect, useRef, useState } from "react";
import { DATA } from "../data.js";
import { img, money, pad, openStatus, useMedia, useInView, reducedMotion } from "../lib.js";
import { Sprite, Splash } from "./Sprites.jsx";

const ITEMS = DATA.heroTable;
const N = ITEMS.length;
const STEP = 360 / N;
const RING = 31; // dish ring radius, % of table diameter

/** Shortest equivalent of `target` (mod 360) next to `from`, so the table never spins the long way. */
const near = (from, target) => target + Math.round((from - target) / 360) * 360;

export default function Hero() {
  const mobile = useMedia("(max-width: 820px)");
  const front = mobile ? -90 : 180; // where the active dish sits: left on laptop, top on phone
  const [cur, setCur] = useState(0);
  const [rot, setRot] = useState(front);
  const [opened, setOpened] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState(() => openStatus(DATA.hours));
  const tableRef = useRef();
  const heroRef = useRef();
  const inView = useInView(heroRef, "0px");
  const drag = useRef(null);

  const goTo = (i) => {
    const idx = ((i % N) + N) % N;
    setCur(idx);
    setOpened(false);
    setRot((r) => near(r, front - idx * STEP));
  };

  // Re-aim when switching between phone/laptop layouts.
  useEffect(() => { setRot((r) => near(r, front - cur * STEP)); }, [front]); // eslint-disable-line

  // Gentle auto-turn until the visitor touches the table.
  useEffect(() => {
    if (touched || opened || !inView || reducedMotion()) return;
    const t = setTimeout(() => goTo(cur + 1), 5500);
    return () => clearTimeout(t);
  }, [cur, touched, opened, inView]); // eslint-disable-line

  useEffect(() => {
    const t = setInterval(() => setStatus(openStatus(DATA.hours)), 60000);
    return () => clearInterval(t);
  }, []);

  // Keyboard arrows when the hero is on screen.
  useEffect(() => {
    if (!inView) return;
    const on = (e) => {
      if (e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight") { setTouched(true); goTo(cur + 1); }
      if (e.key === "ArrowLeft") { setTouched(true); goTo(cur - 1); }
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }); // eslint-disable-line

  /* ---- drag to rotate ---- */
  const angleAt = (e) => {
    const r = tableRef.current.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag.current = { a0: angleAt(e), r0: rot, x0: e.clientX, y0: e.clientY, moved: false, target: e.target };
    setTouched(true);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      setOpened(false);
      tableRef.current.setPointerCapture?.(e.pointerId);
    }
    let delta = angleAt(e) - d.a0;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    setRot(d.r0 + delta);
    d.a0 = angleAt(e);
    d.r0 = d.r0 + delta;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setDragging(false);
    if (d.moved) {
      // snap to the nearest dish
      const idx = Math.round((front - rot) / STEP);
      const norm = ((idx % N) + N) % N;
      setCur(norm);
      setRot(front - idx * STEP);
      return;
    }
    // a tap: front dish opens/closes, another dish comes to the front
    const dishEl = d.target.closest?.("[data-dish]");
    if (!dishEl) return;
    const i = Number(dishEl.dataset.dish);
    if (i === cur) setOpened((o) => !o);
    else goTo(i);
  };

  const item = ITEMS[cur];
  const dish = DATA.dishes[item.id];

  return (
    <section className="hero" id="home" data-section="home" ref={heroRef}>
      <div className="hero-copy">
        <p className="hero-eyebrow"><span className="rule" /><span className="zh">镬<br />气</span><span>The Wok · Chinese kitchen by the sea</span></p>
        <p className="hero-count"><b>{pad(cur + 1)}</b> / {pad(N)}<span className="rule" /><span id="heroChapter">{item.chapter}</span></p>
        <h1 className="hero-name swap" key={"n" + cur} aria-live="polite">
          <span>{item.lines[0]}</span><span>{item.lines[1]}</span>
        </h1>
        <p className="hero-desc swap" key={"d" + cur}>{dish.desc}</p>
        <div className="hero-buy">
          <span className={"vmark" + (dish.veg ? " veg" : "")} title={dish.veg ? "Vegetarian" : "Non-vegetarian"} />
          <span className="hero-price swap" key={"p" + cur}>{money(dish.price)}</span>
          <button className="btn-white" onClick={() => { setTouched(true); setOpened((o) => !o); }} aria-pressed={opened}>
            {opened ? "Close the dish" : "View the dish"} <span>→</span>
          </button>
        </div>
        <div className="hero-ctrl">
          <button className="circle-btn" onClick={() => { setTouched(true); goTo(cur - 1); }} aria-label="Previous dish">←</button>
          <div className="hero-dashes">
            {ITEMS.map((it, i) => (
              <button key={it.id} className={i === cur ? "on" : ""} onClick={() => { setTouched(true); goTo(i); }} aria-label={`Show ${DATA.dishes[it.id].name}`} />
            ))}
          </div>
          <button className="circle-btn" onClick={() => { setTouched(true); goTo(cur + 1); }} aria-label="Next dish">→</button>
        </div>
        <p className="hero-hint"><span className="hint-ring" />Drag the table · tap the dish to see what's inside</p>
      </div>

      <div className="table-wrap">
        <div
          className={"table" + (dragging ? " dragging" : "")}
          ref={tableRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div className="table-ring" style={{ transform: `rotate(${rot}deg)` }}>
            <svg className="table-lettering" viewBox="0 0 1000 1000" aria-hidden="true">
              <defs><path id="tl" d="M500,500 m-300,0 a300,300 0 1,1 600,0 a300,300 0 1,1 -600,0" /></defs>
              <circle cx="500" cy="500" r="330" fill="none" stroke="rgba(90,60,30,.22)" strokeWidth="1.4" />
              <circle cx="500" cy="500" r="248" fill="none" stroke="rgba(90,60,30,.18)" strokeWidth="1.2" />
              <text><textPath href="#tl">SEA · FIRE &amp; SMOKE · THE WOK · CHINESE KITCHEN BY THE SEA · FIRE &amp; SMOKE · THE WOK · BY THE</textPath></text>
            </svg>
            {ITEMS.map((it, i) => {
              const a = (i * STEP * Math.PI) / 180;
              const d = DATA.dishes[it.id];
              const isFront = i === cur;
              return (
                <div
                  key={it.id}
                  data-dish={i}
                  className={"tdish" + (isFront ? " front" : "") + (isFront && opened ? " opened" : "")}
                  style={{ left: `${50 + RING * Math.cos(a)}%`, top: `${50 + RING * Math.sin(a)}%`, "--counter": `${-rot}deg` }}
                >
                  <div className="splash"><Splash /></div>
                  <div className="plate">
                    <img src={img(d.img)} alt={d.name} draggable="false" loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                  </div>
                  {isFront && (
                    <div className="props" aria-hidden="true">
                      {Array.from({ length: 8 }, (_, k) => {
                        const kind = d.props[k % d.props.length];
                        const ang = (k / 8) * Math.PI * 2 + 0.35;
                        const dist = 0.17 + (k % 3) * 0.018; // in table diameters
                        return (
                          <span key={k} className="prop" style={{
                            "--tx": `calc(var(--D) * ${(Math.cos(ang) * dist).toFixed(3)})`,
                            "--ty": `calc(var(--D) * ${(Math.sin(ang) * dist).toFixed(3)})`,
                            "--rot": `${(k * 67) % 360}deg`,
                            transitionDelay: `${k * 0.04}s`
                          }}><Sprite kind={kind} /></span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className={"open-pill" + (status.open ? "" : " closed")}><i /><span>{status.label}</span></div>
    </section>
  );
}
