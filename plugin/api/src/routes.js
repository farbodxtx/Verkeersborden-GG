import { Router } from "express";
import { loadData, reloadData } from "./dataStore.js";
import { assetUrl, enrichSign } from "./assetUrl.js";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(arr) {
  if (!arr.length) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function parseTagsQuery(q) {
  if (!q || typeof q !== "string") return [];
  return q
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function signMatchesAnyTag(sign, anyTags) {
  if (!anyTags.length) return true;
  const st = sign.tags || [];
  return anyTags.some((t) => st.includes(t));
}

function truncate(s, max) {
  const t = (s || "").trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1) + "…";
}

function pickDistractorSigns(pool, correct, count, allSigns) {
  const seen = new Set([(correct.explanation || "").trim()]);
  const sameCat = pool.filter(
    (s) => s.slug !== correct.slug && s.category === correct.category
  );
  const rest = pool.filter(
    (s) => s.slug !== correct.slug && s.category !== correct.category
  );
  const shuffled = shuffle([...sameCat, ...rest]);
  const out = [];
  for (const s of shuffled) {
    if (out.length >= count) break;
    const e = (s.explanation || "").trim();
    if (!e) continue;
    if (seen.has(e)) continue;
    seen.add(e);
    out.push(s);
  }
  for (const s of shuffle(pool)) {
    if (s.slug === correct.slug || out.length >= count) continue;
    if (out.find((x) => x.slug === s.slug)) continue;
    out.push(s);
  }
  const fallback = allSigns && allSigns.length ? allSigns : pool;
  for (const s of shuffle(fallback)) {
    if (s.slug === correct.slug || out.length >= count) continue;
    if (out.find((x) => x.slug === s.slug)) continue;
    out.push(s);
  }
  return out.slice(0, count);
}

export function createApiRouter() {
  const router = Router();

  router.get("/health", (req, res) => {
    const d = loadData();
    res.json({
      ok: true,
      signs: d.count,
      situations: d.situations.length,
      schemaVersion: d.schemaVersion,
    });
  });

  router.post("/admin/reload", (req, res) => {
    const secret = process.env.PLUGIN_ADMIN_SECRET;
    if (secret && req.headers["x-admin-secret"] !== secret) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const d = reloadData();
    res.json({ ok: true, count: d.count });
  });

  router.get("/tags", (req, res) => {
    const d = loadData();
    res.json(d.tagDefinitions);
  });

  router.get("/signs/categories", (req, res) => {
    const d = loadData();
    res.json({ categories: d.categories });
  });

  router.get("/signs", (req, res) => {
    const d = loadData();
    let list = [...d.signs];

    const tags = parseTagsQuery(req.query.tags);
    if (tags.length) {
      list = list.filter((s) => signMatchesAnyTag(s, tags));
    }

    const category = req.query.category;
    if (category && typeof category === "string") {
      list = list.filter((s) => s.category === category);
    }

    const q = (req.query.q || "").trim().toLowerCase();
    if (q) {
      list = list.filter((s) => {
        const code = (s.code || "").toLowerCase();
        const expl = (s.explanation || "").toLowerCase();
        const slug = (s.slug || "").toLowerCase();
        return code.includes(q) || expl.includes(q) || slug.includes(q);
      });
    }

    const page = Math.max(1, parseInt(String(req.query.page || "1"), 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(String(req.query.limit || "24"), 10) || 24)
    );
    const start = (page - 1) * limit;
    const slice = list.slice(start, start + limit);

    res.json({
      page,
      limit,
      total: list.length,
      signs: slice.map((s) => enrichSign(s)),
    });
  });

  router.get("/signs/:slug", (req, res) => {
    const d = loadData();
    const sign = d.signs.find((s) => s.slug === req.params.slug);
    if (!sign) {
      return res.status(404).json({ error: "Not found" });
    }
    res.json(enrichSign(sign));
  });

  router.get("/situations", (req, res) => {
    const d = loadData();
    const bySign = new Map(d.signs.map((s) => [s.slug, s]));

    /** Tags from UI chips: match situation_tags OR any sign in the situation */
    const filterTags = [
      ...parseTagsQuery(req.query.tags),
      ...parseTagsQuery(req.query.situation_tags),
    ];

    let list = d.situations.map((sit) => {
      const signObjs = (sit.sign_slugs || [])
        .map((slug) => bySign.get(slug))
        .filter(Boolean);

      return {
        slug: sit.slug,
        title_nl: sit.title_nl,
        body_nl: sit.body_nl || "",
        situation_tags: sit.situation_tags || [],
        sign_slugs: sit.sign_slugs || [],
        signs_count: signObjs.length,
        preview: signObjs.slice(0, 5).map((s) => ({
          slug: s.slug,
          imageUrl: assetUrl(s.image),
        })),
      };
    });

    if (filterTags.length) {
      list = list.filter((sit) => {
        const st = sit.situation_tags || [];
        const signObjs = (sit.sign_slugs || [])
          .map((slug) => bySign.get(slug))
          .filter(Boolean);
        return filterTags.some((t) => {
          if (st.includes(t)) return true;
          return signObjs.some((s) => signMatchesAnyTag(s, [t]));
        });
      });
    }

    const q = (req.query.q || "").trim().toLowerCase();
    if (q) {
      list = list.filter(
        (sit) =>
          (sit.title_nl || "").toLowerCase().includes(q) ||
          (sit.body_nl || "").toLowerCase().includes(q)
      );
    }

    res.json({ situations: list });
  });

  router.get("/situations/:slug", (req, res) => {
    const d = loadData();
    const bySign = new Map(d.signs.map((s) => [s.slug, s]));
    const sit = d.situations.find((s) => s.slug === req.params.slug);
    if (!sit) {
      return res.status(404).json({ error: "Not found" });
    }
    const signs = (sit.sign_slugs || [])
      .map((slug) => bySign.get(slug))
      .filter(Boolean)
      .map((s) => enrichSign(s));

    res.json({
      slug: sit.slug,
      title_nl: sit.title_nl,
      body_nl: sit.body_nl || "",
      situation_tags: sit.situation_tags || [],
      sign_slugs: sit.sign_slugs || [],
      signs,
    });
  });

  router.get("/quiz/question", (req, res) => {
    const d = loadData();
    const tags = parseTagsQuery(req.query.tags);
    let mode = req.query.mode;
    if (!mode || mode === "random") {
      mode = Math.random() < 0.5 ? "image_to_explanation" : "explanation_to_image";
    }
    if (mode !== "image_to_explanation" && mode !== "explanation_to_image") {
      mode = "image_to_explanation";
    }

    let pool = d.signs.filter((s) => (s.explanation || "").trim().length > 15);
    if (tags.length) {
      pool = pool.filter((s) => signMatchesAnyTag(s, tags));
    }
    if (pool.length < 4) {
      pool = d.signs.filter((s) => (s.explanation || "").trim().length > 3);
    }
    if (pool.length < 4) {
      pool = [...d.signs];
    }

    const correct = pickRandom(pool);
    if (!correct) {
      return res.status(500).json({ error: "No signs available" });
    }

    const distractors = pickDistractorSigns(pool, correct, 3, d.signs);
    const rows = shuffle([correct, ...distractors]);
    const correctIdx = rows.findIndex((s) => s.slug === correct.slug);
    const correctChoiceId = `c${correctIdx}`;

    if (mode === "image_to_explanation") {
      const choices = rows.map((sig, i) => ({
        id: `c${i}`,
        explanation_nl: truncate(sig.explanation, 300),
      }));
      res.json({
        id: `q_${Date.now()}_${correct.slug}`,
        mode: "image_to_explanation",
        question_nl: "Welke uitleg hoort bij dit bord?",
        hint_nl: "Er is geen goede of foute volgorde — lees de vier teksten en kies de passende.",
        sign: {
          slug: correct.slug,
          category: correct.category,
          image: correct.image,
          imageUrl: assetUrl(correct.image),
        },
        choices,
        correctChoiceId,
        correctSignSlug: correct.slug,
      });
      return;
    }

    const choices = rows.map((sig, i) => ({
      id: `c${i}`,
      slug: sig.slug,
      imageUrl: assetUrl(sig.image),
      image: sig.image,
    }));

    res.json({
      id: `q_${Date.now()}_${correct.slug}`,
      mode: "explanation_to_image",
      question_nl: "Welk bord hoort bij deze uitleg?",
      hint_nl: "Kies het plaatje dat bij de tekst past (code is niet belangrijk).",
      explanation_nl: truncate(correct.explanation, 360),
      choices,
      correctChoiceId,
      correctSignSlug: correct.slug,
    });
  });

  router.post("/quiz/check", (req, res) => {
    const { correctChoiceId, selectedChoiceId, signSlug } = req.body || {};
    if (!correctChoiceId || !selectedChoiceId || !signSlug) {
      return res.status(400).json({
        error: "correctChoiceId, selectedChoiceId, signSlug required",
      });
    }
    const ok = String(correctChoiceId) === String(selectedChoiceId);
    const d = loadData();
    const sign = d.signs.find((s) => s.slug === signSlug);
    res.json({
      correct: ok,
      explanation: sign ? sign.explanation : "",
      sign: sign ? enrichSign(sign) : null,
    });
  });

  return router;
}
