import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { SignDetailContent } from "../components/SignDetailContent";
import { fetchSign } from "../api/client";
import type { TrafficSign } from "../api/types";

export function SignDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [sign, setSign] = useState<TrafficSign | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setErr(null);
    fetchSign(slug)
      .then(setSign)
      .catch(() => setErr("Bord niet gevonden."));
  }, [slug]);

  if (err) {
    return (
      <div className="page-narrow">
        <p>
          {err} <Link to="/browse">Terug naar zoeken</Link>
        </p>
      </div>
    );
  }
  if (!sign) {
    return (
      <div className="page-narrow">
        <p className="muted">Laden…</p>
      </div>
    );
  }

  return (
    <div className="page-narrow">
      <Link to="/browse" className="back-link muted">
        ← Zoeken
      </Link>
      <SignDetailContent sign={sign} showLinkToFullPage />
    </div>
  );
}
