import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LogoIcon } from "./home/Icons";

/**
 * Navigation configuration.
 * Each item defines a route and its display label.
 */
const NAV_ITEMS = [
  { to: "/", end: true, label: "Home" },
  { to: "/browse", end: false, label: "Zoeken" },
  { to: "/situations", end: false, label: "Situaties" },
  { to: "/quiz", end: false, label: "Quiz" },
];

/**
 * Main application layout component.
 * Provides consistent header, navigation, and content structure.
 */
export function Layout() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  // Close mobile nav on route change
  useEffect(() => {
    setOpen(false);
  }, [loc.pathname]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-brand">
            <NavLink to="/" end>
              <span className="app-brand__logo">
                <LogoIcon size={20} />
              </span>
              <span>Verkeersborden</span>
            </NavLink>
          </h1>
          
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="nav-toggle-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="sr-only">Menu openen</span>
          </button>
          
          <nav
            id="primary-nav"
            className={`nav ${open ? "nav--open" : ""}`}
            aria-label="Hoofdnavigatie"
          >
            {NAV_ITEMS.map(({ to, end, label }) => (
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
