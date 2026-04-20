import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchSituation } from "../api/client";
import { SignCard } from "../components/SignCard";
import type { TrafficSign } from "../api/types";

type Detail = {
  slug: string;
  title_nl: string;
  body_nl: string;
  situation_tags: string[];
  signs: TrafficSign[];
};

export function SituationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Detail | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setErr(null);
    fetchSituation(slug)
      .then((r) => setData(r as Detail))
      .catch(() => setErr("Situatie niet gevonden."));
  }, [slug]);

  if (err) {
    return (
      <p>
        {err} <Link to="/situations">Terug</Link>
      </p>
    );
  }
  if (!data) {
    return <p className="muted">Laden…</p>;
  }

  return (
    <div className="page-situation-detail">
      <Link to="/situations" className="back-link muted">
        ← Situaties
      </Link>
      <header className="page-header">
        <h1 className="page-title">{data.title_nl}</h1>
        <p className="page-lead" style={{ maxWidth: "65ch" }}>
          {data.body_nl}
        </p>
      </header>
      <div className="chips" style={{ marginBottom: "1rem" }}>
        {(data.situation_tags || []).map((t) => (
          <span key={t} className="chip on" style={{ cursor: "default" }}>
            {t}
          </span>
        ))}
      </div>
      <h2 className="section-heading">Borden in deze situatie</h2>
      <div className="card-grid card-grid--signs">
        {data.signs.map((s) => (
          <SignCard key={s.slug} sign={s} />
        ))}
      </div>
    </div>
  );
}
