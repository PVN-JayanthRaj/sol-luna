import { ArticleCategory, ArticleStatus, Reference, SystemType } from './reference.model';

export interface ArticleSummary {
  id: number;
  slug: string;
  title: string;
  system_type: SystemType;
  category: ArticleCategory;
  summary: string;
  content_html: string;
  cover_image_url: string | null;
  author_name: string;
  status: ArticleStatus;
  is_featured: boolean;
  is_bridge_series: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  reference_count: number;
}

export interface ArticleDetail extends ArticleSummary {
  key_takeaways: string[];
  references: Reference[];
}

export interface PaginatedArticles {
  items: ArticleSummary[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ArticlePayload {
  title: string;
  slug?: string;
  system_type: SystemType;
  category: ArticleCategory;
  summary: string;
  content_html: string;
  key_takeaways: string[];
  cover_image_url?: string | null;
  author_name?: string;
  status: ArticleStatus;
  is_featured: boolean;
  is_bridge_series: boolean;
  reference_ids: number[];
}

export interface GlossaryTerm {
  id: number;
  term: string;
  slug: string;
  sanskrit_or_origin: string | null;
  system_type: SystemType;
  definition: string;
}

export interface MoonPhase {
  name: string;
  illumination_pct: number;
  age_days: number;
  glyph: string;
  vedic_paksha: string;
  guidance: string;
}

export interface SkyTransitNote {
  id: number;
  headline: string;
  detail: string;
  system_type: SystemType;
  badge: string;
  updated_at: string;
}

export interface SkySnapshot {
  date: string;
  moon: MoonPhase;
  highlights: SkyTransitNote[];
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  username: string;
  display_name: string;
  role: string;
}

export interface MediaUploadResponse {
  url: string;
  filename: string;
  content_type: string;
}

export const SYSTEM_LABELS: Record<SystemType, string> = {
  VEDIC: 'Vedic (Jyotish)',
  WESTERN: 'Western',
  BOTH: 'Both / Comparative',
};

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
  BASICS: 'Basics',
  PLANETS_HOUSES: 'Planets & Houses',
  TRANSITS: 'Transits',
  MYTHOLOGY: 'Mythology',
  COMPARATIVE: 'Vedic vs. Western',
  GUIDES: 'Study Guides',
};
