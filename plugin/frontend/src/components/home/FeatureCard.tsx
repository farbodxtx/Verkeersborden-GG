import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CheckIcon, ArrowRightIcon } from "./Icons";

interface FeatureCardProps {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
  highlights: string[];
  to: string;
  ctaText: string;
  variant?: "primary" | "default" | "accent";
}

export function FeatureCard({
  icon,
  title,
  description,
  highlights,
  to,
  ctaText,
  variant = "default",
}: FeatureCardProps) {
  return (
    <article className={`gg-feature-card gg-feature-card--${variant}`}>
      <div className="gg-feature-card__header">
        <span className="gg-feature-card__icon" aria-hidden="true">
          {icon}
        </span>
        <h2 className="gg-feature-card__title">{title}</h2>
      </div>

      <p className="gg-feature-card__description">{description}</p>

      <ul className="gg-feature-card__highlights" aria-label={`Kenmerken van ${title}`}>
        {highlights.map((item) => (
          <li key={item} className="gg-feature-card__highlight">
            <CheckIcon size={14} className="gg-icon--check" />
            {item}
          </li>
        ))}
      </ul>

      <Link to={to} className="gg-feature-card__cta">
        {ctaText}
        <ArrowRightIcon size={14} className="gg-icon--arrow" />
      </Link>
    </article>
  );
}
