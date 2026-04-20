import { useCallback, useEffect, useState } from "react";
import { fetchCategories, fetchSigns, fetchTags } from "../api/client";
import type { TagDefinition, TrafficSign } from "../api/types";
import { SignCard } from "../components/SignCard";
import { SignModal } from "../components/SignModal";
import { useDebouncedValue } from "../lib/useDebouncedValue";

export function BrowsePage() {
  const [signs, setSigns] = useState<TrafficSign[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const debouncedQ = useDebouncedValue(q, 400);
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [tagDefs, setTagDefs] = useState<TagDefinition[]>([]);
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const [modalSlug, setModalSlug] = useState<string | null>(null);

  const limit = 24;

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetchSigns({
        page,
        limit,
        q: debouncedQ.trim() || undefined,
        category: category || undefined,
        tags: activeTags.size ? [...activeTags] : undefined,
      });
      setSigns(res.signs);
      setTotal(res.total);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Fout bij laden");
      setSigns([]);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQ, category, activeTags]);

  useEffect(() => {
    fetchCategories().then((r) => setCategories(r.categories));
    fetchTags().then((r) => setTagDefs(r.tags));
  }, []);

  const tagFilterKey = [...activeTags].sort().join(",");

  useEffect(() => {
    setPage(1);
  }, [debouncedQ, category, tagFilterKey]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleTag = (slug: string) => {
    setActiveTags((prev) => {
      const n = new Set(prev);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });
  };

  return (
    <div className="page-browse">
      <header className="page-header">
        <h1 className="page-title">Zoek verkeersborden</h1>
        <p className="page-lead muted">
          Filter op categorie en tags, zoek in code of uitleg. Tik op een bord om
          details te zien — zonder de pagina te verlaten.
        </p>
      </header>

      <section className="panel panel--filters" aria-label="Filters">
        <div className="filters-row">
          <label className="field">
            <span className="field-label">Zoeken</span>
            <input
              type="search"
              className="field-input"
              placeholder="Code of trefwoord in uitleg…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span className="field-label">Categorie</span>
            <select
              className="field-input"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Alle categorieën</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="filter-hint muted">
          Tags: een bord matcht als het <strong>één van</strong> de gekozen tags
          heeft. Thema → vorm/kleur → overige tags.
        </p>
        <div className="chips-row">
          {activeTags.size > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setActiveTags(new Set())}
            >
              Wis tagfilters
            </button>
          )}
        </div>
        <div className="chips chips--wrap">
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
                className={`chip ${activeTags.has(t.slug) ? "on" : ""}`}
                onClick={() => toggleTag(t.slug)}
              >
                {t.label_nl}
              </button>
            ))}
        </div>
      </section>

      {err && (
        <div className="alert bad" role="alert">
          {err}
        </div>
      )}
      {loading && (
        <div className="loading-line muted" aria-live="polite">
          Laden…
        </div>
      )}

      {!loading && !err && (
        <>
          <div className="results-bar">
            <span className="results-count">
              {total} resultaat{total !== 1 ? "en" : ""}
            </span>
          </div>
          <div className="card-grid card-grid--signs">
            {signs.map((s) => (
              <SignCard key={s.slug} sign={s} onOpen={setModalSlug} />
            ))}
          </div>
          <nav className="pager" aria-label="Paginering">
            <button
              type="button"
              className="btn secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Vorige
            </button>
            <span className="muted pager-info">
              Pagina {page} · {Math.ceil(total / limit) || 1}
            </span>
            <button
              type="button"
              className="btn secondary"
              disabled={page * limit >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Volgende
            </button>
          </nav>
        </>
      )}

      <SignModal slug={modalSlug} onClose={() => setModalSlug(null)} />
    </div>
  );
}
