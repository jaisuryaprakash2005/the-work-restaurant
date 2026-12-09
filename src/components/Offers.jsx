import { useEffect, useState } from "react";
import { DATA } from "../data.js";
import { img, reducedMotion } from "../lib.js";

export default function Offers() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = DATA.offers.length;
  const go = (k) => setI(((k % n) + n) % n);

  useEffect(() => {
    if (paused || reducedMotion()) return;
    const t = setTimeout(() => go(i + 1), 6000);
    return () => clearTimeout(t);
  }, [i, paused]); // eslint-disable-line

  return (
    <section className="offers" id="offers" data-section="cocktails">
      <div className={"offer-frame" + (paused ? " paused" : "")} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
        <div className="offer-track" style={{ transform: `translateX(${-i * 100}%)` }}>
          {DATA.offers.map((o, k) => (
            <div className="offer" key={o.big} aria-hidden={k !== i} aria-roledescription="slide">
              <div>
                <p className="offer-brand">The Wok<small>CHINESE KITCHEN</small></p>
                <p className="offer-script">{o.script}</p>
                <h3 className="offer-big">{o.big}</h3>
                <p className="offer-sub">{o.sub}</p>
                <p className="offer-when">{o.when}</p>
                <div className="offer-cta">
                  <a className="btn-gold" href="#book" tabIndex={k === i ? 0 : -1}>{o.cta}</a>
                  <p className="offer-side"><b>{o.side[0]}</b><span>{o.side[1]}</span></p>
                </div>
              </div>
              <div className="offer-visual">
                <span className="offer-ring" />
                <img className={"offer-dish" + (o.cutout ? "" : " photo")} src={img(o.img)} alt="" loading="lazy" />
                <div className="offer-badge"><span>{o.badge[0]}</span><span>{o.badge[1]}</span><b>{o.badge[2]}</b><span>{o.badge[3]}</span></div>
              </div>
              <span className="offer-url">thewok.example</span>
            </div>
          ))}
        </div>
        <button className="offer-arrow prev" onClick={() => go(i - 1)} aria-label="Previous offer">‹</button>
        <button className="offer-arrow next" onClick={() => go(i + 1)} aria-label="Next offer">›</button>
      </div>
      <div className="offer-dots">
        {DATA.offers.map((o, k) => (
          <button key={k + "-" + (k === i ? i : "x")} className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Offer ${k + 1}`} />
        ))}
      </div>
    </section>
  );
}
