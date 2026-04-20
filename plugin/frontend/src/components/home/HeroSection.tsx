import type { ReactNode } from "react";

interface HeroSectionProps {
  eyebrow: string;
  title: string;
  description: ReactNode;
  status?: ReactNode;
}

export function HeroSection({ eyebrow, title, description, status }: HeroSectionProps) {
  return (
    <section className="gg-hero">
      <div className="gg-hero__content">
        <p className="gg-hero__eyebrow">{eyebrow}</p>
        <h1 className="gg-hero__title">{title}</h1>
        <p className="gg-hero__description">{description}</p>
        {status && <div className="gg-hero__status">{status}</div>}
      </div>
    </section>
  );
}
