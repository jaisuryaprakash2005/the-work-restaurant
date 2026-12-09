import { useRef } from "react";
import { img, clamp, useInView, useFrame, reducedMotion } from "../lib.js";
import Embers from "./Embers.jsx";

export default function FireSteam({ onOpen3d }) {
  const wipe = useRef();
  const inView = useInView(wipe, "0px");
  const st = useRef({ touched: false, dragging: false, t: 0 });

  const setX = (pct) => wipe.current.style.setProperty("--x", clamp(pct, 4, 96).toFixed(2) + "%");

  // Sweeps gently by itself until someone touches it.
  useFrame((dt) => {
    if (st.current.touched) return;
    st.current.t += dt / 1000;
    setX(50 + Math.sin(st.current.t * 0.55) * 30);
  }, inView && !reducedMotion());

  const fromEvent = (e) => {
    const r = wipe.current.getBoundingClientRect();
    setX(((e.clientX - r.left) / r.width) * 100);
  };
  const down = (e) => {
    if (e.target.closest("a, button:not(.wipe-handle)")) return;
    st.current.touched = true;
    st.current.dragging = true;
    if (e.target.closest(".wipe-handle")) e.currentTarget.setPointerCapture(e.pointerId);
    fromEvent(e);
  };
  const move = (e) => { if (st.current.dragging) fromEvent(e); };
  const up = () => { st.current.dragging = false; };
  const key = (e) => {
    const cur = parseFloat(wipe.current.style.getPropertyValue("--x")) || 50;
    if (e.key === "ArrowLeft") { st.current.touched = true; setX(cur - 5); }
    if (e.key === "ArrowRight") { st.current.touched = true; setX(cur + 5); }
  };

  const marquee = (text) => <div><span>{text}&nbsp;</span><span>{text}&nbsp;</span></div>;

  return (
    <section className="stations" id="stations" data-section="kitchen">
      <div className="marquee big top" aria-hidden="true">{marquee("Fire & Steam ✦ Wok Hei ✦ Dim Sum ✦")}</div>
      <div className="wipe" ref={wipe} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="wipe-layer steam">
          <img src={img("dimsum-steam")} alt="Bamboo steamer of dumplings with rising steam" loading="lazy" draggable="false" />
          <div className="steam-puffs" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>
          <div className="station-label right"><b>03</b><strong>Steam</strong><span>Bamboo, slow &amp; soft</span></div>
        </div>
        <div className="wipe-layer fire">
          <img src={img("kitchen-fire")} alt="Flames leaping from the wok station" loading="lazy" draggable="false" />
          <Embers count={50} />
          <div className="station-label left"><b>02</b><strong>Fire</strong><span>Wok hei at 400°</span></div>
        </div>
        <div className="wipe-line">
          <button className="wipe-handle" aria-label="Drag to compare the fire and steam stations" onKeyDown={key}>←→</button>
        </div>
        <div className="wipe-center">
          <h2>Two stations.<br /><em>One kitchen.</em></h2>
          <p>Watch both stations fire up from your table.</p>
          <a className="btn-gold glow" href="#book">Book a reservation →</a>
        </div>
        <div className="venue-card">
          <p>Tonight · from 6 PM</p>
          <strong>Pick your seat in 3D</strong>
          <button className="btn-white sm" onClick={onOpen3d}>Explore the venue →</button>
        </div>
      </div>
      <div className="marquee big bottom outline" aria-hidden="true">{marquee("Flame made to order ✦ Steamed to order ✦")}</div>
    </section>
  );
}
