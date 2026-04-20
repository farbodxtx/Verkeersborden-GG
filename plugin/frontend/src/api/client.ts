import { apiUrl } from "../lib/config";
import type {
  QuizCheckResponse,
  QuizQuestion,
  SignsListResponse,
  SituationsResponse,
  TagDefinition,
  TrafficSign,
} from "./types";

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export async function fetchHealth() {
  return json<{ ok: boolean; signs: number; situations: number }>("/api/health");
}

export async function fetchTags(): Promise<{ tags: TagDefinition[] }> {
  return json<{ tags: TagDefinition[] }>("/api/tags");
}

export async function fetchCategories(): Promise<{ categories: string[] }> {
  return json("/api/signs/categories");
}

export async function fetchSigns(params: {
  page?: number;
  limit?: number;
  tags?: string[];
  category?: string;
  q?: string;
}): Promise<SignsListResponse> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.tags?.length) sp.set("tags", params.tags.join(","));
  if (params.category) sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  const q = sp.toString();
  return json(`/api/signs${q ? `?${q}` : ""}`);
}

export async function fetchSign(slug: string): Promise<TrafficSign> {
  return json(`/api/signs/${encodeURIComponent(slug)}`);
}

/** `tags`: match if situation has the tag OR any contained sign has it (recommended for chip filters). */
export async function fetchSituations(params: {
  tags?: string[];
  situation_tags?: string[];
  q?: string;
}): Promise<SituationsResponse> {
  const sp = new URLSearchParams();
  if (params.tags?.length) sp.set("tags", params.tags.join(","));
  if (params.situation_tags?.length) {
    sp.set("situation_tags", params.situation_tags.join(","));
  }
  if (params.q) sp.set("q", params.q);
  const q = sp.toString();
  return json(`/api/situations${q ? `?${q}` : ""}`);
}

export async function fetchSituation(slug: string) {
  return json(`/api/situations/${encodeURIComponent(slug)}`);
}

export async function fetchQuizQuestion(params?: {
  tags?: string[];
  mode?: "image_to_explanation" | "explanation_to_image" | "random";
}): Promise<QuizQuestion> {
  const sp = new URLSearchParams();
  if (params?.tags?.length) sp.set("tags", params.tags.join(","));
  if (params?.mode) sp.set("mode", params.mode);
  const q = sp.toString();
  return json(`/api/quiz/question${q ? `?${q}` : ""}`);
}

export async function postQuizCheck(body: {
  correctChoiceId: string;
  selectedChoiceId: string;
  signSlug: string;
}): Promise<QuizCheckResponse> {
  return json("/api/quiz/check", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
