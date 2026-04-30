export enum ArticleType {
  ABOUT = 'about',
  INTRODUCE = 'introduce',
  TIMELINE = 'timeline',
}

export interface Article {
  id: number;
  created_at?: string | Date;
  updated_at?: string | Date;
  name: string;
  type: ArticleType;
  image?: string;
  description?: string;
  metadata?: Record<string, any>;
}
