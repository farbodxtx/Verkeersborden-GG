import { Link } from "react-router-dom";
import type { TrafficSign } from "../api/types";

export function SignCard({
  sign,
  onOpen,
}: {
  sign: TrafficSign;
  /** When set, opens panel instead of navigating (Zoeken) */
  onOpen?: (slug: string) => void;
}) {
  const src = sign.imageUrl || "";
  const inner = (
    <>
      {src ? (
        <img
          className="sign-thumb"
          src={src}
          alt=""
          loading="lazy"
        />
      ) : (
        <div className="sign-thumb sign-thumb--empty muted">Geen afbeelding</div>
      )}
      <div className="sign-card-code">{sign.code}</div>
      <div className="sign-card-meta muted">
        {sign.category}
        {sign.vorm_nl ? <> · {sign.vorm_nl}</> : null}
      </div>
    </>
  );

  if (onOpen) {
    return (
      <button
        type="button"
        className="sign-card card-interactive"
        onClick={() => onOpen(sign.slug)}
      >
        {inner}
      </button>
    );
  }

  return (
    <Link to={`/sign/${sign.slug}`} className="sign-card card-interactive">
      {inner}
    </Link>
  );
}
