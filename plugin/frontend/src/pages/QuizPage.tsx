import { useCallback, useEffect, useState } from "react";
import { fetchQuizQuestion, fetchTags, postQuizCheck } from "../api/client";
import type { QuizQuestion, TagDefinition } from "../api/types";

type QuizMode = "image_to_explanation" | "explanation_to_image" | "random";

export function QuizPage() {
  const [tagDefs, setTagDefs] = useState<TagDefinition[]>([]);
  const [filterTags, setFilterTags] = useState<Set<string>>(new Set());
  const [quizMode, setQuizMode] = useState<QuizMode>("random");
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    explanation: string;
  } | null>(null);

  useEffect(() => {
    fetchTags().then((r) => setTagDefs(r.tags));
  }, []);

  const next = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setSelectedId(null);
    setFeedback(null);
    try {
      const tags = filterTags.size ? [...filterTags] : undefined;
      const mode = quizMode === "random" ? "random" : quizMode;
      const q = await fetchQuizQuestion({ tags, mode });
      setQuestion(q);
    } catch (e) {
      setQuestion(null);
      setLoadError(
        e instanceof Error
          ? e.message
          : "Kan geen vraag laden. Start de API (poort 3001)."
      );
    } finally {
      setLoading(false);
    }
  }, [filterTags, quizMode]);

  useEffect(() => {
    void next();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only
  }, []);

  const toggleFilter = (slug: string) => {
    setFilterTags((prev) => {
      const n = new Set(prev);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });
  };

  const pick = async (choiceId: string) => {
    if (!question || selectedId) return;
    setSelectedId(choiceId);
    try {
      const r = await postQuizCheck({
        correctChoiceId: question.correctChoiceId,
        selectedChoiceId: choiceId,
        signSlug: question.correctSignSlug,
      });
      setFeedback({
        correct: r.correct,
        explanation: r.explanation || "",
      });
    } catch {
      setFeedback({ correct: false, explanation: "" });
    }
  };

  return (
    <div className="page-quiz">
      <header className="page-header">
        <h1 className="page-title">Quiz</h1>
        <p className="page-lead muted">
          Kies de juiste uitleg bij een plaatje, of het juiste plaatje bij een uitleg.
          Het gaat om <strong>begrip</strong> in het verkeer — niet om de code op het
          bord.
        </p>
      </header>

      <div className="quiz-layout">
        <aside className="quiz-sidebar panel">
          <h2 className="panel-title">Instellingen</h2>
          <label className="field">
            <span className="field-label">Vraagtype</span>
            <select
              className="field-input"
              value={quizMode}
              onChange={(e) => setQuizMode(e.target.value as QuizMode)}
            >
              <option value="random">Willekeurig (afwisselend)</option>
              <option value="image_to_explanation">Plaatje → kies uitleg</option>
              <option value="explanation_to_image">Uitleg → kies plaatje</option>
            </select>
          </label>
          <p className="muted" style={{ fontSize: "0.9rem", marginTop: "0.75rem" }}>
            Optioneel: beperk vragen tot borden met bepaalde tags.
          </p>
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
                  className={`chip ${filterTags.has(t.slug) ? "on" : ""}`}
                  onClick={() => toggleFilter(t.slug)}
                >
                  {t.label_nl}
                </button>
              ))}
          </div>
          <button
            type="button"
            className="btn secondary quiz-new-btn"
            onClick={() => void next()}
            disabled={loading}
          >
            {loading ? "Laden…" : "Nieuwe vraag"}
          </button>
        </aside>

        <div className="quiz-main">
          {loadError && (
            <div className="alert bad quiz-alert" role="alert">
              <strong>API-fout:</strong> {loadError}
              <p className="quiz-alert-hint">
                Start de API (poort 3001) vanuit de map <code>plugin</code>:{" "}
                <code className="inline-code">npm run dev</code>
              </p>
            </div>
          )}

          {loading && <div className="quiz-loading muted">Vraag laden…</div>}

          {question && !loading && !loadError && (
            <article className="quiz-card panel">
              <div className="quiz-card-head">
                <span className="quiz-chip">
                  {question.mode === "image_to_explanation"
                    ? "Plaatje → uitleg"
                    : "Uitleg → plaatje"}
                </span>
              </div>

              {question.mode === "image_to_explanation" && (
                <div className="quiz-stage">
                  <p className="quiz-question">{question.question_nl}</p>
                  <p className="quiz-hint muted">{question.hint_nl}</p>
                  {question.sign.imageUrl ? (
                    <div className="quiz-image-wrap">
                      <img
                        className="quiz-image"
                        src={question.sign.imageUrl}
                        alt="Verkeersbord"
                      />
                    </div>
                  ) : null}
                  <div className="choices-explain">
                    {question.choices.map((c) => {
                      const done = !!selectedId;
                      const isSel = selectedId === c.id;
                      const isCorrect = c.id === question.correctChoiceId;
                      let cls = "choice-explain";
                      if (done && isCorrect) cls += " correct";
                      else if (done && isSel && !isCorrect) cls += " wrong";
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={cls}
                          disabled={done}
                          onClick={() => void pick(c.id)}
                        >
                          {c.explanation_nl}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {question.mode === "explanation_to_image" && (
                <div className="quiz-stage">
                  <p className="quiz-question">{question.question_nl}</p>
                  <p className="quiz-hint muted">{question.hint_nl}</p>
                  <blockquote className="quiz-explain-block">
                    {question.explanation_nl}
                  </blockquote>
                  <div className="choices-images">
                    {question.choices.map((c) => {
                      const done = !!selectedId;
                      const isSel = selectedId === c.id;
                      const isCorrect = c.id === question.correctChoiceId;
                      let cls = "choice-img-wrap";
                      if (done && isCorrect) cls += " correct";
                      else if (done && isSel && !isCorrect) cls += " wrong";
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={cls}
                          disabled={done}
                          onClick={() => void pick(c.id)}
                        >
                          <img src={c.imageUrl} alt="" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {feedback && <FeedbackBlock feedback={feedback} />}
              {feedback && (
                <button
                  type="button"
                  className="btn quiz-next-footer"
                  onClick={() => void next()}
                >
                  Volgende vraag
                </button>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

function FeedbackBlock({
  feedback,
}: {
  feedback: { correct: boolean; explanation: string };
}) {
  return (
    <div className={`alert quiz-feedback ${feedback.correct ? "ok" : "bad"}`}>
      {feedback.correct ? "Goed zo!" : "Niet helemaal — lees de uitleg hieronder."}
      {feedback.explanation ? (
        <p className="quiz-feedback-text">{feedback.explanation}</p>
      ) : null}
    </div>
  );
}
