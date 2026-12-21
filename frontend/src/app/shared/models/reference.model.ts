export type SystemType = 'VEDIC' | 'WESTERN' | 'BOTH';

export type ReferenceCategory = 'BOOK' | 'SCRIPTURE' | 'TOOL' | 'LINK';

export type ArticleStatus = 'DRAFT' | 'PUBLISHED';

export type ArticleCategory =
  | 'BASICS'
  | 'PLANETS_HOUSES'
  | 'TRANSITS'
  | 'MYTHOLOGY'
  | 'COMPARATIVE'
  | 'GUIDES';

export interface Reference {
  id: number;
  title: string;
  author_or_source: string | null;
  url: string | null;
  category: ReferenceCategory;
  system_type: SystemType;
  notes: string;
  created_at: string;
  article_count: number;
}

export interface ReferencePayload {
  title: string;
  author_or_source?: string | null;
  url?: string | null;
  category: ReferenceCategory;
  system_type: SystemType;
  notes: string;
}

export const REFERENCE_CATEGORY_LABELS: Record<ReferenceCategory, string> = {
  SCRIPTURE: 'Classical Texts',
  BOOK: 'Books',
  TOOL: 'Chart Calculators & Tools',
  LINK: 'Astronomy & Sky Links',
};
