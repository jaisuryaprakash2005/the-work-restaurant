import { DATA } from "../data.js";
import { DAYS_LONG } from "../lib.js";

export function Ticker() {
  const half = [...DATA.ticker, ...DATA.ticker];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[...half, ...half].map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  );
}

export function Footer() {
  const today = new Date().getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];
  const { brand, hours } = DATA;
  return (
    <footer className="footer">
      <div className="foot-grid">
        <div>
          <p className="foot-logo">{brand.name}</p>
          <p>Chinese kitchen &amp; cocktail bar by the sea.</p>
        </div>
        <div>
          <h4>Hours</h4>
          <ul>
            {order.map((d) => (
              <li key={d} className={d === today ? "today" : ""}>
                <span>{DAYS_LONG[d]}</span>
                <span>{hours[d] ? `${hours[d][0]} – ${hours[d][1]}` : "Closed"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Find us</h4>
          <p>{brand.address}</p>
          <p><a href={"tel:" + brand.phone.replace(/\s/g, "")}>{brand.phone}</a><br /><a href={"mailto:" + brand.email}>{brand.email}</a></p>
        </div>
        <div>
          <h4>Explore</h4>
          <p><a href="#menu">The menu</a><br /><a href="#cocktails">Cocktails</a><br /><a href="#book">Reservations</a></p>
        </div>
      </div>
      <p className="foot-small">© {new Date().getFullYear()} {brand.name}. Prices in ₹, taxes extra.</p>
    </footer>
  );
}
