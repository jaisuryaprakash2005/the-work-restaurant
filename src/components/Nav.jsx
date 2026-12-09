import { useEffect, useRef, useState } from "react";

const LINKS = [
  ["home", "Home"],
  ["cocktails", "Cocktails"],
  ["menu", "Menu"],
  ["kitchen", "Kitchen"]
];

export function Logo() {
  return (
    <span className="logo-inner">
      <span className="logo-the">THE</span>
      <span className="logo-word">
        W
        <svg className="logo-o" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" strokeWidth="6" />
          <path d="M20 6c2 4 7 7 7 13a7 7 0 0 1-14 0c0-3 1.6-4.6 3-6 0 2.4 1.4 4 3 4 0-4.2-1.6-7 1-11z" fill="#ff7a1a" />
          <path d="M20 14c1 2 3 3.4 3 6a3 3 0 0 1-6 0c0-1.4.8-2.2 1.4-3 .2 1 .8 1.8 1.6 1.8 0-1.8-.6-3 0-4.8z" fill="#ffd23f" />
          <path d="M30 10 38 2" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
        K
      </span>
    </span>
  );
}

export default function Nav({ onOpen3d }) {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const bar = useRef();

  // Scroll-spy: whichever [data-section] crosses the middle of the screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.section)),
      { rootMargin: "-48% 0px -48% 0px" }
    );
    document.querySelectorAll("[data-section]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Reading progress under the nav (DOM write only, no re-render).
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  return (
    <header className={"nav" + (open ? " open" : "")}>
      <a className="logo" href="#home" aria-label="The Wok — home"><Logo /></a>
      <nav className="nav-links" aria-label="Main">
        {LINKS.map(([id, label]) => (
          <a key={id} href={"#" + id} className={active === id ? "active" : ""} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="nav-cta">
        <button className="btn-outline" onClick={onOpen3d}>Book in 3D</button>
        <a className="btn-gold" href="#book">Book a table <span className="arrow-dot">→</span></a>
      </div>
      <button className="nav-burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
      <span className="nav-progress" ref={bar} aria-hidden="true" />
    </header>
  );
}
