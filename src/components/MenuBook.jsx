import { useEffect, useRef, useState } from "react";
import { DATA } from "../data.js";
import { img, pad, clamp, pageTop, useInView, useFrame, useMedia, money, reducedMotion } from "../lib.js";

const CH = DATA.chapters;
const PAGES = CH.length;          // spreads after the cover: p runs 0 (closed) … PAGES
const LEAVES = PAGES + 1;         // leaf 0 = cover, leaf k = chapter k-1 list (front) / chapter k photo (back)
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* ---------- page faces ---------- */
function Cover() {
  return (
    <div className="face front cover">
      <div className="cover-frame" />
      <p className="cover-zh">镬气</p>
      <p className="cover-name">The<br />Wok</p>
      <p className="cover-sub">Chinese kitchen by the sea</p>
      <p className="cover-menu">MENU</p>
      <p className="cover-hint">Scroll to open ↓</p>
    </div>
  );
}

function Intro() {
  return (
    <div className="face back">
      <div className="pg">
        <img className="pg-photo" src={img("dimsum-steam")} alt="" loading="lazy" />
        <p className="pg-zh">镬气</p>
        <h4 className="pg-welcome">Welcome to <em>The Wok</em></h4>
        <p className="pg-intro">Wok hei is the smoky breath a seasoned wok gives food only at full fire. Everything on these pages is cooked for it: fast, hot, and to order.</p>
        <ul className="toc">
          {CH.map((c, i) => (
            <li key={c.id}><span>{c.zh}</span><span>{c.label}</span><i /><b>{pad(3 + i * 2)}</b></li>
          ))}
        </ul>
        <span className="pg-no">02</span>
      </div>
    </div>
  );
}

function ChapterList({ c, i }) {
  return (
    <div className="face front">
      <div className="pg">
        <div className="ch-head">
          <span className="ch-zh">{c.zh}</span>
          <div><small>Chapter {ROMAN[i]}</small><h4>{c.label}</h4></div>
          <span className="ch-seal">{c.zh[0]}</span>
        </div>
        <svg className="ch-wave" viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7 Q75 0 150 5 T300 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        <p className="ch-sub">{c.sub}</p>
        <ul className="menu-items">
          {c.items.map(([name, desc, price, veg]) => (
            <li key={name}>
              <span className={"vmark" + (veg ? " veg" : "")} />
              <div className="mi-line"><b>{name}</b><i />{price > 0 && <span>{money(price)}</span>}</div>
              <p>{desc}</p>
            </li>
          ))}
        </ul>
        {c.note && <p className="pg-note">{c.note}</p>}
        <p className="pg-legend"><span className="vmark veg" /> Veg <span className="vmark" /> Non-veg · ₹, taxes extra</p>
        <span className="pg-no">{pad(3 + i * 2)}</span>
      </div>
    </div>
  );
}

function PhotoPage({ c, i }) {
  return (
    <div className="face back">
      <figure className="full-photo" style={{ margin: 0 }}>
        <img src={img(c.photo)} alt="" loading="lazy" />
        <figcaption><small>Chapter {ROMAN[i]}</small><b>{c.label}</b><span>{c.zh}</span></figcaption>
      </figure>
      <span className="pg-no" style={{ left: "7%" }}>{pad(2 + i * 2)}</span>
    </div>
  );
}

function Thanks({ back }) {
  return (
    <div className={"face " + (back ? "back" : "front")}>
      <div className="pg thanks"><p className="pg-zh">谢谢</p><b>Thank you</b><p className="pg-intro">Ask us about allergens — every dish is cooked to order.</p></div>
    </div>
  );
}

export default function MenuBook() {
  const sec = useRef();
  const book = useRef();
  const leaves = useRef([]);
  const baseLeft = useRef();
  const mobile = useMedia("(max-width: 820px)");
  const inView = useInView(sec, "200px");
  const [spread, setSpread] = useState(0);
  const st = useRef({ top: 0, span: 1, p: 0, last: -1, pw: 300 });

  useEffect(() => {
    const measure = () => {
      if (!sec.current) return;
      st.current.top = pageTop(sec.current);
      st.current.span = Math.max(1, sec.current.offsetHeight - innerHeight);
      st.current.pw = book.current.offsetWidth / 2;
      st.current.last = -1; // force a redraw
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  const draw = (p) => {
    let rightTop = -1, leftTop = -1;
    const ts = [];
    for (let i = 0; i < LEAVES; i++) {
      const t = ease(clamp((p - i - 0.1) / 0.8, 0, 1));
      ts.push(t);
      if (t === 0 && rightTop < 0) rightTop = i;
      if (t === 1) leftTop = i;
    }
    for (let i = 0; i < LEAVES; i++) {
      const el = leaves.current[i];
      if (!el) continue;
      const t = ts[i];
      if (t === 0 || t === 1) {
        // Lying flat: exactly zero depth keeps the text pixel-sharp; only the top page of each pile is drawn.
        el.style.transform = t === 0 ? "none" : "rotateY(-180deg)";
        el.style.visibility = i === rightTop || i === leftTop ? "visible" : "hidden";
        el.style.zIndex = t === 0 ? LEAVES - i : i;
        el.style.setProperty("--shade", 0);
      } else {
        const lift = Math.sin(Math.PI * t);
        el.style.transform = `translateZ(${(lift * 40 + 1).toFixed(2)}px) rotateY(${(-180 * t).toFixed(2)}deg) skewY(${(lift * (t < 0.5 ? -1.2 : 1.2)).toFixed(2)}deg)`;
        el.style.visibility = "visible";
        el.style.zIndex = 100;
        el.style.setProperty("--shade", (lift * 0.55).toFixed(3));
      }
    }
    const openness = clamp(p, 0, 1);
    const shift = mobile ? -st.current.pw / 2 : Math.round((-st.current.pw / 2) * (1 - openness));
    book.current.style.setProperty("--shift", shift + "px");
    baseLeft.current.style.opacity = openness;
  };

  useFrame(() => {
    const s = st.current;
    const target = clamp((scrollY - s.top) / s.span, 0, 1) * PAGES;
    s.p += (target - s.p) * (reducedMotion() ? 1 : 0.09);
    if (Math.abs(target - s.p) < 0.001) s.p = target;
    if (s.p === s.last) return; // nothing changed
    s.last = s.p;
    draw(s.p);
    const k = Math.round(s.p);
    setSpread((old) => (old === k ? old : k));
  }, inView);

  useEffect(() => { st.current.last = -1; }, [mobile]);

  const jump = (k) => {
    const s = st.current;
    const k2 = clamp(k, 0, PAGES);
    window.scrollTo({ top: s.top + (k2 / PAGES) * s.span + 1, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section className="book-sec" id="menu" data-section="menu" ref={sec}>
      <div className="book-pin">
        <div className="book-zh" aria-hidden="true">菜单</div>
        <div className="book-head">
          <p className="eyebrow center"><span className="rule" />The menu<span className="rule" /></p>
          <h2 className="mega-title small">Open the <em>book</em></h2>
        </div>
        <div className="book-stage">
          <div className="book" ref={book}>
            <div className="page base-left" ref={baseLeft} />
            <div className="page base-right"><Thanks /></div>
            {Array.from({ length: LEAVES }, (_, i) => (
              <div className="leaf" key={i} ref={(el) => (leaves.current[i] = el)} style={{ zIndex: LEAVES - i, visibility: i === 0 ? "visible" : "hidden" }}>
                {i === 0 ? <Cover /> : <ChapterList c={CH[i - 1]} i={i - 1} />}
                {i === 0 ? <Intro /> : i < LEAVES - 1 ? <PhotoPage c={CH[i]} i={i} /> : <Thanks back />}
              </div>
            ))}
          </div>
        </div>
        <div className="book-nav">
          <button className="circle-btn red" onClick={() => jump(spread - 1)} aria-label="Previous spread">←</button>
          <div className="chips">
            {["Cover", ...CH.map((c) => c.label)].map((label, k) => (
              <button key={label} className={spread === k ? "on" : ""} onClick={() => jump(k)}>{label}</button>
            ))}
          </div>
          <button className="circle-btn red" onClick={() => jump(spread + 1)} aria-label="Next spread">→</button>
        </div>
      </div>
    </section>
  );
}
