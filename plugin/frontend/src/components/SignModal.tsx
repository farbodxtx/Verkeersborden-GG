import { useEffect, useId, useRef, useState } from "react";
import { fetchSign } from "../api/client";
import type { TrafficSign } from "../api/types";
import { SignDetailContent } from "./SignDetailContent";

export function SignModal({
  slug,
  onClose,
}: {
  slug: string | null;
  onClose: () => void;
}) {
  const [sign, setSign] = useState<TrafficSign | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!slug) {
      setSign(null);
      setErr(null);
      return;
    }
    setLoading(true);
    setErr(null);
    setSign(null);
    fetchSign(slug)
      .then((s) => {
        setSign(s);
      })
      .catch(() => setErr("Kon dit bord niet laden."))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slug, onClose]);

  useEffect(() => {
    if (slug && sign && panelRef.current) {
      const closeBtn = panelRef.current.querySelector<HTMLButtonElement>(
        ".modal-close"
      );
      closeBtn?.focus();
    }
  }, [slug, sign]);

  if (!slug) return null;

  return (
    <div
      className="modal-root"
      role="presentation"
      onClick={onClose}
    >
      <div className="modal-backdrop" aria-hidden />
      <div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <h2 id={titleId} className="modal-title">
            Borddetails
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Sluiten"
          >
            <span aria-hidden>×</span>
          </button>
        </header>
        <div className="modal-body">
          {loading && <p className="muted modal-status">Laden…</p>}
          {err && !loading && (
            <p className="alert bad" role="alert">
              {err}
            </p>
          )}
          {sign && !loading && <SignDetailContent sign={sign} />}
        </div>
      </div>
    </div>
  );
}
