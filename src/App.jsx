import { useCallback, useEffect, useRef, useState } from "react";
import { scrollToId } from "./lib.js";
import Nav from "./components/Nav.jsx";
import Hero from "./components/Hero.jsx";
import BuildTable from "./components/BuildTable.jsx";
import Kitchen from "./components/Kitchen.jsx";
import Dining from "./components/Dining.jsx";
import CocktailReel from "./components/CocktailReel.jsx";
import Offers from "./components/Offers.jsx";
import MenuBook from "./components/MenuBook.jsx";
import FireSteam from "./components/FireSteam.jsx";
import Nights from "./components/Nights.jsx";
import Booking from "./components/Booking.jsx";
import { Footer, Ticker } from "./components/Chrome.jsx";

const ORDER_KEY = "thewok.order";

export default function App() {
  // dishId -> quantity (insertion order = order dishes were set on the table)
  const [order, setOrder] = useState(() => {
    try { return JSON.parse(localStorage.getItem(ORDER_KEY)) || {}; } catch { return {}; }
  });
  const [preorder, setPreorder] = useState(false);
  const [seat] = useState(null); // seats are now picked on the 3D page (booking-3d.html)
  const [toast, setToast] = useState("");
  const toastTimer = useRef();

  useEffect(() => { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); }, [order]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3800);
  }, []);

  const addDish = useCallback((id) => setOrder((o) => ({ ...o, [id]: (o[id] || 0) + 1 })), []);
  const removeDish = useCallback((id) => setOrder((o) => {
    const n = { ...o };
    if (n[id] > 1) n[id] -= 1; else delete n[id];
    return n;
  }), []);
  const clearOrder = useCallback(() => setOrder({}), []);

  const orderWithBooking = () => {
    setPreorder(true);
    scrollToId("book");
  };

  // the walk-through 3D booking is its own page, so Three.js never loads on the main site
  const open3d = () => { window.location.href = "./booking-3d.html"; };

  return (
    <>
      <Nav onOpen3d={open3d} />
      <main>
        <Hero />
        <BuildTable order={order} onAdd={addDish} onRemove={removeDish} onClear={clearOrder} onOrder={orderWithBooking} />
        <Kitchen />
        <Dining />
        <CocktailReel />
        <Offers />
        <MenuBook />
        <FireSteam onOpen3d={open3d} />
        <Nights />
        <Booking
          order={preorder ? order : {}}
          onClearPreorder={() => setPreorder(false)}
          seat={seat}
          onOpen3d={open3d}
          toast={showToast}
        />
      </main>
      <Footer />
      <Ticker />
      <div className={"toast" + (toast ? " show" : "")} role="status">{toast}</div>
    </>
  );
}
