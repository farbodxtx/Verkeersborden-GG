import type { TrafficSign } from "../api/types";

/** Tag chips: show human-friendly labels for theme_* ; else slug */
function tagLabel(slug: string): string {
  if (slug.startsWith("theme_")) {
    return slug
      .replace(/^theme_/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return slug.replace(/_/g, " ");
}

export function SignDetailContent({
  sign,
  showLinkToFullPage = false,
}: {
  sign: TrafficSign;
  showLinkToFullPage?: boolean;
}) {
  const src = sign.imageUrl || "";

  return (
    <div className="sign-detail-inner">
      <div className="sign-detail-meta">
        <div className="sign-detail-code">{sign.code}</div>
        <p className="sign-detail-category">{sign.category}</p>
        {(sign.vorm_nl || sign.kleur_nl) && (
          <p className="sign-detail-vk muted">
            {sign.vorm_nl ? <span>Vorm: {sign.vorm_nl}</span> : null}
            {sign.vorm_nl && sign.kleur_nl ? " · " : null}
            {sign.kleur_nl ? <span>Kleur: {sign.kleur_nl}</span> : null}
          </p>
        )}
        <div className="chips sign-detail-tags">
          {(sign.tags || [])
            .filter((t) => !t.startsWith("vorm_") && !t.startsWith("kleur_"))
            .map((t) => (
              <span key={t} className="chip on" style={{ cursor: "default" }}>
                {tagLabel(t)}
              </span>
            ))}
        </div>
      </div>
      <div className="sign-detail-visual">
        {src ? (
          <img
            className="sign-detail-img"
            src={src}
            alt={sign.code}
            loading="lazy"
          />
        ) : (
          <div className="sign-detail-img sign-detail-img--empty muted">
            Geen afbeelding
          </div>
        )}
      </div>
      <p className="sign-detail-explain">{sign.explanation}</p>
      {showLinkToFullPage && (
        <p className="muted" style={{ fontSize: "0.85rem", marginBottom: 0 }}>
          Deelbare link: <code className="inline-code">/sign/{sign.slug}</code>
        </p>
      )}
    </div>
  );
}
