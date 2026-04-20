import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchHealth } from "../api/client";

export function HomePage() {
  const [health, setHealth] = useState<string | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((h) =>
        setHealth(`${h.signs} borden · ${h.situations} situaties geladen`)
      )
      .catch(() =>
        setHealth(
          "API niet bereikbaar. Start vanuit de map «plugin»: npm install && npm run install:all && npm run dev"
        )
      );
  }, []);

  return (
    <div className="page-home">
      <section className="hero">
        <p className="hero-eyebrow">GelijkGeslaagd · Theorie</p>
        <h1 className="hero-title">Verkeersborden oefenen</h1>
        <p className="hero-text muted">
          Zoek en filter op categorie en tags, leer per situatie, of test je kennis
          met de quiz — gericht op <strong>betekenis</strong>, niet op uit het hoofd
          leren van codes.
        </p>
        {health && (
          <p className="hero-status" data-api={health.includes("API niet") ? "off" : "on"}>
            {health}
          </p>
        )}
      </section>

      <div className="home-grid">
        <article className="feature-card">
          <div className="feature-icon" aria-hidden>
            🔍
          </div>
          <h2 className="feature-title">Zoeken & filteren</h2>
          <p className="feature-text muted">
            Alle borden doorzoeken, filteren op categorie, vorm, kleur en thema. Tik op
            een kaart voor details in een paneel.
          </p>
          <Link to="/browse" className="btn feature-cta">
            Open zoeken
          </Link>
        </article>
        <article className="feature-card">
          <div className="feature-icon" aria-hidden>
            📍
          </div>
          <h2 className="feature-title">Situaties</h2>
          <p className="feature-text muted">
            Thema&apos;s zoals snelweg, rotonde of parkeren: welke borden horen bij
            welke context.
          </p>
          <Link to="/situations" className="btn secondary feature-cta">
            Bekijk situaties
          </Link>
        </article>
        <article className="feature-card feature-card--accent">
          <div className="feature-icon" aria-hidden>
            ✓
          </div>
          <h2 className="feature-title">Quiz</h2>
          <p className="feature-text muted">
            Plaatje ↔ uitleg: trainen wat een bord <em>betekent</em> in het verkeer.
          </p>
          <Link to="/quiz" className="btn feature-cta">
            Start quiz
          </Link>
        </article>
      </div>
    </div>
  );
}
