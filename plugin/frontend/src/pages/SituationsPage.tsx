import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchHealth, fetchSituations, fetchTags } from "../api/client";
import type { SituationListItem, TagDefinition } from "../api/types";
import { useDebouncedValue } from "../lib/useDebouncedValue";

export function SituationsPage() {
  const [list, setList] = useState<SituationListItem[]>([]);
  const [tagDefs, setTagDefs] = useState<TagDefinition[]>([]);
  const [active, setActive] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const debouncedQ = useDebouncedValue(q, 400);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [catalogSituations, setCatalogSituations] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetchSituations({
        tags: active.size ? [...active] : undefined,
        q: debouncedQ.trim() || undefined,
      });
      setList(res.situations);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Fout");
      setList([]);
    } finally {
      setLoading(false);
    }
  }, [active, debouncedQ]);

  useEffect(() => {
    fetchTags().then((r) => setTagDefs(r.tags));
    fetchHealth()
      .then((h) => setCatalogSituations(h.situations))
      .catch(() => setCatalogSituations(null));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (slug: string) => {
    setActive((prev) => {
      const n = new Set(prev);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });
  };

  return (
    <div className="page-situations">
      <header className="page-header">
        <h1 className="page-title">Situaties</h1>
        <p className="page-lead muted">
          Elke situatie verbindt borden die bij elkaar horen (VVN-thema, gedeelde tags,
          of combinaties zoals snelweg + afrit). Filter op tags; open een situatie voor
          alle uitlegteksten.
        </p>
      </header>

      <section className="panel panel--filters" aria-label="Zoeken en filters">
        <label className="field">
          <span className="field-label">Zoek in titel</span>
          <input
            className="field-input"
            type="search"
            placeholder="Titel of beschrijving…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </section>

      {catalogSituations != null && (
        <p className="muted" style={{ marginBottom: "0.35rem" }}>
          Catalogus: <strong>{catalogSituations}</strong> situaties (alle 378 borden zijn
          ergens gekoppeld).
        </p>
      )}
      <p className="muted" style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}>
        Filter: situatie komt mee als het <strong>thema</strong> past, of als{" "}
        <strong>minstens één bord</strong> in die situatie de tag heeft. Geen tag geselecteerd =
        alles tonen.
      </p>
      <div className="chips" style={{ marginBottom: "0.75rem" }}>
        {active.size > 0 && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setActive(new Set())}
          >
            Wis filters
          </button>
        )}
      </div>
      <div className="chips chips--wrap" style={{ marginBottom: "1.25rem" }}>
        {[...tagDefs]
          .sort((a, b) => {
            const o = (k: string | undefined) =>
              k === "theme" ? 0 : k === "facet" ? 1 : 2;
            return o(a.kind) - o(b.kind) || a.label_nl.localeCompare(b.label_nl, "nl");
          })
          .map((t) => (
            <button
              key={t.slug}
              type="button"
              className={`chip ${active.has(t.slug) ? "on" : ""}`}
              onClick={() => toggle(t.slug)}
            >
              {t.label_nl}
            </button>
          ))}
      </div>

      {err && <p className="alert bad">{err}</p>}
      {loading && <p className="muted">Laden…</p>}

      {!loading &&
        list.map((sit) => (
          <section key={sit.slug} className="situation-block panel">
            <h2 className="situation-block-title">
              <Link to={`/situations/${sit.slug}`}>{sit.title_nl}</Link>
            </h2>
            <p className="muted">{sit.body_nl}</p>
            <div className="chips">
              {(sit.situation_tags || []).map((t) => (
                <span key={t} className="chip on" style={{ cursor: "default" }}>
                  {tagDefs.find((d) => d.slug === t)?.label_nl ?? t}
                </span>
              ))}
            </div>
            {sit.preview && sit.preview.length > 0 && (
              <div className="situation-preview" aria-hidden>
                {sit.preview.map((p) => (
                  <img key={p.slug} src={p.imageUrl} alt="" />
                ))}
              </div>
            )}
            <p className="muted" style={{ marginBottom: 0 }}>
              {sit.signs_count} bord{sit.signs_count !== 1 ? "en" : ""}
            </p>
          </section>
        ))}
    </div>
  );
}
