import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";

const nav = [
  { to: "/", end: true, label: "Home" },
  { to: "/browse", end: false, label: "Zoeken" },
  { to: "/situations", end: false, label: "Situaties" },
  { to: "/quiz", end: false, label: "Quiz" },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [loc.pathname]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-brand">
            <NavLink to="/" end>
              Verkeersborden
            </NavLink>
          </h1>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="nav-toggle-bars" aria-hidden>
              <span />
              <span />
              <span />
            </span>
            <span className="sr-only">Menu</span>
          </button>
          <nav
            id="primary-nav"
            className={`nav ${open ? "nav--open" : ""}`}
            aria-label="Hoofdmenu"
          >
            {nav.map(({ to, end, label }) => (
              <NavLink
                key={to + String(end)}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link--active" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
