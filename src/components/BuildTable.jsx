import { useState } from "react";
import { DATA } from "../data.js";
import { img, money } from "../lib.js";

// Where plates land on the table (% of table): a ring of six, then the centre.
const SLOTS = [[50, 22], [74.5, 36], [74.5, 64], [50, 78], [25.5, 64], [25.5, 36], [50, 50]];

export function DishImage({ dish, className = "" }) {
  return dish.photo
    ? <img className={"plate-photo " + className} src={img(dish.img)} alt={dish.name} loading="lazy" draggable="false" />
    : <img className={className} src={img(dish.img)} alt={dish.name} loading="lazy" draggable="false" />;
}

export default function BuildTable({ order, onAdd, onRemove, onClear, onOrder }) {
  const [tab, setTab] = useState(DATA.tableTabs[0].id);
  const ids = Object.keys(order);
  const count = ids.reduce((s, id) => s + order[id], 0);
  const total = ids.reduce((s, id) => s + order[id] * DATA.dishes[id].price, 0);
  const shown = ids.length > SLOTS.length ? ids.slice(0, SLOTS.length - 1) : ids;
  const extra = ids.length - shown.length;
  const list = Object.entries(DATA.dishes).filter(([, d]) => d.cat === tab);

  return (
    <section className="build" id="build" data-section="home">
      <div className="build-table-col">
        <div className="build-table" aria-label="Your table, seen from above">
          <div className="build-cloth" />
          {ids.length === 0 && <p className="build-empty">Your table is empty.<br /><small>Tap + to set a dish down.</small></p>}
          {shown.map((id, i) => (
            <div className="bdish" key={id} style={{ left: SLOTS[i][0] + "%", top: SLOTS[i][1] + "%" }}>
              <div className="plate"><DishImage dish={DATA.dishes[id]} /></div>
              {order[id] > 1 && <span className="qty" key={order[id]}>× {order[id]}</span>}
            </div>
          ))}
          {extra > 0 && (
            <div className="bdish more" style={{ left: "50%", top: "50%" }}><span>+{extra}</span></div>
          )}
        </div>
      </div>

      <div className="build-list-col">
        <h2 className="build-title">Set your own<br />table</h2>
        <div className="tabs" role="tablist">
          {DATA.tableTabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={"tab" + (tab === t.id ? " on" : "")} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
        <ul className="dish-list" key={tab}>
          {list.map(([id, d], i) => (
            <li key={id} className={order[id] ? "in" : ""} style={{ animationDelay: i * 0.05 + "s" }}>
              <div className="thumb">
                <DishImage dish={d} />
                {order[id] > 0 && <span className="count">{order[id]}</span>}
              </div>
              <div>
                <h4>{d.name}<i className={d.veg ? "veg" : ""} title={d.veg ? "Vegetarian" : "Non-vegetarian"} /></h4>
                <p>{d.desc}</p>
              </div>
              <span className="price">{money(d.price)}</span>
              <button className="add" onClick={() => onAdd(id)} aria-label={`Add ${d.name} to your table`}>+</button>
            </li>
          ))}
        </ul>
      </div>

      <aside className="ticket" aria-label="Your table">
        <div className="ticket-head">
          <p className="ticket-count"><span className="rule" /><b>{count}</b> {count === 1 ? "item" : "items"}</p>
          <h3>Your table</h3>
          {count > 0 && <button className="ticket-clear" onClick={onClear}>Clear table</button>}
        </div>
        <ul className="ticket-lines">
          {ids.length === 0 && <li className="ticket-none">Nothing on the table yet.</li>}
          {ids.map((id) => {
            const d = DATA.dishes[id];
            return (
              <li key={id}>
                <span className="q">{order[id] > 1 ? `${order[id]} ×` : ""}</span>
                <span>{d.name}</span>
                <b>{money(d.price * order[id])}</b>
                <button className="minus" onClick={() => onRemove(id)} aria-label={`Remove one ${d.name}`}>−</button>
              </li>
            );
          })}
        </ul>
        <div className="ticket-foot">
          <div className="ticket-total"><span>Total</span><b>{money(total)}</b></div>
          <button className="btn-gold wide" disabled={!count} onClick={onOrder}>Order with my booking <span className="arrow-dot red">→</span></button>
        </div>
      </aside>
    </section>
  );
}
