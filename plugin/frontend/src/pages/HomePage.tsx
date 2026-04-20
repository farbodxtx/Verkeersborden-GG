import { useEffect, useState } from "react";
import { fetchHealth } from "../api/client";
import {
  HeroSection,
  FeatureGrid,
  FeatureCard,
  StatusBadge,
  SearchIcon,
  SituationIcon,
  QuizIcon,
} from "../components/home";

/**
 * Feature configuration for the homepage.
 * Each feature represents a main module of the application.
 */
const FEATURES = [
  {
    id: "search",
    icon: <SearchIcon size={24} />,
    title: "Zoeken & filteren",
    description:
      "Doorzoek alle verkeersborden met geavanceerde filters op categorie, vorm, kleur en thema. Bekijk details direct in een overzichtelijk paneel.",
    highlights: [
      "Filter op categorie en tags",
      "Zoek op code of trefwoord",
      "Directe detail weergave",
    ],
    to: "/browse",
    ctaText: "Open zoeken",
    variant: "primary" as const,
  },
  {
    id: "situations",
    icon: <SituationIcon size={24} />,
    title: "Situaties",
    description:
      "Leer verkeersborden in context. Ontdek welke borden bij elkaar horen op de snelweg, rotonde, bij parkeren en meer.",
    highlights: [
      "Thematische groepering",
      "Contextgebonden leren",
      "Complete uitleg per situatie",
    ],
    to: "/situations",
    ctaText: "Bekijk situaties",
    variant: "default" as const,
  },
  {
    id: "quiz",
    icon: <QuizIcon size={24} />,
    title: "Quiz",
    description:
      "Test je kennis met interactieve quizvragen. Koppel afbeeldingen aan uitleg en andersom, gericht op begrip in het verkeer.",
    highlights: [
      "Plaatje naar uitleg",
      "Uitleg naar plaatje",
      "Direct feedback",
    ],
    to: "/quiz",
    ctaText: "Start quiz",
    variant: "accent" as const,
  },
];

export function HomePage() {
  const [health, setHealth] = useState<{
    status: "loading" | "online" | "offline";
    text: string;
  }>({ status: "loading", text: "Verbinding maken..." });

  useEffect(() => {
    fetchHealth()
      .then((h) =>
        setHealth({
          status: "online",
          text: `${h.signs} borden en ${h.situations} situaties beschikbaar`,
        })
      )
      .catch(() =>
        setHealth({
          status: "offline",
          text: "API niet bereikbaar. Start: npm run dev in /plugin",
        })
      );
  }, []);

  return (
    <div className="page-home">
      <HeroSection
        eyebrow="GelijkGeslaagd Theorie"
        title="Verkeersborden oefenen"
        description={
          <>
            Zoek en filter op categorie en tags, leer per situatie, of test je
            kennis met de quiz — gericht op <strong>betekenis</strong>, niet op
            uit het hoofd leren van codes.
          </>
        }
        status={<StatusBadge status={health.status} text={health.text} />}
      />

      <FeatureGrid columns={3}>
        {FEATURES.map((feature) => (
          <FeatureCard
            key={feature.id}
            id={feature.id}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            highlights={feature.highlights}
            to={feature.to}
            ctaText={feature.ctaText}
            variant={feature.variant}
          />
        ))}
      </FeatureGrid>
    </div>
  );
}
