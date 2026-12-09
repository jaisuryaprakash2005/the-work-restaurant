import { DATA } from "../data.js";
import { img, money } from "../lib.js";
import Embers from "./Embers.jsx";

export default function Kitchen() {
  return (
    <section className="kitchen" id="kitchen" data-section="kitchen">
      <div className="kitchen-banner">
        <img className="kb-img" src={img("kitchen-fire")} alt="A chef tossing a flaming wok at the station" loading="lazy" />
        <Embers count={70} />
        <div className="kb-shade" />
        <div className="kb-copy">
          <p className="eyebrow light"><span className="rule" />The kitchen</p>
          <h2>Clean flavours, fierce fire,<br /><em>honest</em> ingredients</h2>
          <p>No clutter, no shortcuts. A seasoned wok, a hot flame, and ingredients that speak for themselves — cooked live on our line.</p>
          <a className="btn-ghost" href="#menu">See the menu →</a>
          <p className="kb-meta"><b>01</b>Full flame · live from the line</p>
        </div>
      </div>

      <div className="combos">
        {DATA.combos.map((c) => (
          <article className="combo" key={c.name}>
            <div className="combo-media">
              <img src={img(c.img)} alt={c.name} loading="lazy" />
              <span className="pill tag">{c.tag}</span>
              <span className="pill cat">{c.cat}</span>
              <span className="pill rate">{c.rating} ★<small>{c.reviews}</small></span>
            </div>
            <div className="combo-body">
              <h3>{c.name}</h3>
              <p className="items">{c.items}</p>
              <div className="combo-price">
                <s>{money(c.was)}</s>
                <strong>{money(c.now)}</strong>
                <span className="save">Save {money(c.was - c.now)}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
