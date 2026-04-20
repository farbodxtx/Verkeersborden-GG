export interface TrafficSign {
  code: string;
  slug: string;
  category: string;
  /** RVV-vorm (VVN): acht_hoeking, driehoek, rechthoek, rond, vierkant */
  vorm?: string;
  vorm_nl?: string;
  /** Dominante bordkleur */
  kleur?: string;
  kleur_nl?: string;
  node_id: string;
  image: string;
  metadata: string;
  explanation: string;
  tags: string[];
  imageUrl?: string;
  metadataUrl?: string;
}

export interface TagDefinition {
  slug: string;
  label_nl: string;
  label_en: string;
  /** theme | facet (vorm/kleur) | context */
  kind?: string;
}

export interface SignsListResponse {
  page: number;
  limit: number;
  total: number;
  signs: TrafficSign[];
}

export interface SituationListItem {
  slug: string;
  title_nl: string;
  body_nl: string;
  situation_tags: string[];
  sign_slugs: string[];
  signs_count: number;
  preview?: { slug: string; imageUrl: string }[];
}

export interface SituationsResponse {
  situations: SituationListItem[];
}

/** Quiz: image → pick matching explanation */
export interface QuizQuestionImageToExplanation {
  id: string;
  mode: "image_to_explanation";
  question_nl: string;
  hint_nl: string;
  sign: Pick<
    TrafficSign,
    "slug" | "category" | "image" | "imageUrl"
  >;
  choices: { id: string; explanation_nl: string }[];
  correctChoiceId: string;
  correctSignSlug: string;
}

/** Quiz: explanation → pick matching image */
export interface QuizQuestionExplanationToImage {
  id: string;
  mode: "explanation_to_image";
  question_nl: string;
  hint_nl: string;
  explanation_nl: string;
  choices: {
    id: string;
    slug: string;
    imageUrl: string;
    image: string;
  }[];
  correctChoiceId: string;
  correctSignSlug: string;
}

export type QuizQuestion =
  | QuizQuestionImageToExplanation
  | QuizQuestionExplanationToImage;

export interface QuizCheckResponse {
  correct: boolean;
  explanation: string;
  sign: TrafficSign | null;
}
