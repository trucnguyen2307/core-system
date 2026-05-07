export enum ArticleType {
  BLOG = 'blog',
  ARTICLE = 'article',
  TIMELINE = 'timeline',
}

export interface Article {
  id: number;
  sort?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  created_at?: string | Date;
  updated_at?: string | Date;
  name: string;
  type: ArticleType;
  image?: string;
  description?: string;
  metadata?: Record<string, any>;
}
