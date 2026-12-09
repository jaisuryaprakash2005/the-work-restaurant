import { useEffect, useRef, useState } from "react";
import { DATA } from "../data.js";
import { img, useMedia } from "../lib.js";

export default function Dining() {
  const [open, setOpen] = useState(1);
  const mobile = useMedia("(max-width: 820px)");
  const wrap = useRef();
  const tapLock = useRef(null); // scrollY at the last tap

  // Phones: scrolling opens the strip under 55% of the screen — unless a tap just chose one.
  useEffect(() => {
    if (!mobile) return;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (tapLock.current !== null) {
          if (Math.abs(scrollY - tapLock.current) < innerHeight / 3) return;
          tapLock.current = null;
        }
        const line = innerHeight * 0.55;
        const strips = wrap.current?.children;
        if (!strips) return;
        for (let i = 0; i < strips.length; i++) {
          const r = strips[i].getBoundingClientRect();
          if (r.top <= line && r.bottom >= line) { setOpen(i); break; }
        }
      });
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [mobile]);

  const tap = (i) => {
    setOpen(i);
    if (mobile) tapLock.current = scrollY;
  };

  return (
    <section className="dining" id="dining" data-section="kitchen">
      <p className="eyebrow center"><span className="rule" />Food &amp; drinks<span className="rule" /></p>
      <h2 className="mega-title">Dining at The Wok</h2>
      <p className="lede">A concise kitchen menu: honest plates built around clean ingredients and careful fire.</p>
      <div className="strips" ref={wrap}>
        {DATA.strips.map((s, i) => (
          <button
            key={s.name}
            className={"strip" + (open === i ? " open" : "")}
            onMouseEnter={() => !mobile && setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => tap(i)}
            aria-expanded={open === i}
          >
            <img src={img(s.img)} alt="" loading="lazy" />
            <span className="strip-label">{s.name}</span>
            <span className="strip-title"><small>THE WOK</small><b>{s.name}</b></span>
          </button>
        ))}
      </div>
    </section>
  );
}
