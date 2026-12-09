import { useState } from "react";
import { DATA } from "../data.js";
import { img, useMedia } from "../lib.js";

const TILTS = [-2.5, 2, -1.5, 2.5, -2, 1.5, -3, 2];

export default function Nights() {
  const [active, setActive] = useState(null); // "copy-index"
  const hover = useMedia("(hover: hover)");
  const items = DATA.nights;

  return (
    <section className="nights" id="nights" data-section="cocktails">
      <div className="nights-box">
        <div className="nights-head">
          <p>At the bar this week</p>
          <h2>Every night has a mood.</h2>
        </div>
        <div className="nights-strip">
          {/* the list twice, side by side, for a seamless loop */}
          <div className={"nights-track" + (active ? " paused" : "")}>
            {[0, 1].flatMap((copy) =>
              items.map((n, i) => {
                const key = `${copy}-${i}`;
                const on = active === key;
                return (
                  <article
                    key={key}
                    className={"ncard" + (on ? " on" : "")}
                    style={{ "--r": TILTS[i % TILTS.length] + "deg" }}
                    onMouseEnter={() => hover && setActive(key)}
                    onMouseLeave={() => hover && setActive(null)}
                    onClick={() => !hover && setActive(on ? null : key)}
                    aria-hidden={copy === 1}
                  >
                    <div className="ncard-media">
                      <img src={img(n.img)} alt="" loading="lazy" />
                      <span className="day">{n.day}</span>
                    </div>
                    <div className="ncard-bar">
                      <h3>{n.name}</h3>
                      <button
                        tabIndex={copy === 1 ? -1 : 0}
                        aria-expanded={on}
                        aria-label={`Details for ${n.name}`}
                        onClick={(e) => { e.stopPropagation(); setActive(on ? null : key); }}
                      >
                        <span>↗</span>
                      </button>
                    </div>
                    <div className="ncard-more">
                      <div>
                        <dl><dt>When</dt><dd>{n.day === "Signature" ? "Every night" : n.day}</dd></dl>
                        <p>{n.desc}</p>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
      <div className="wordmark" aria-hidden="true">THE WOK</div>
    </section>
  );
}
