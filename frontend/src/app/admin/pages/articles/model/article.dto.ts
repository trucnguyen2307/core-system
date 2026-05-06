import { ArticleType } from './article.model';

export interface CreateArticlePayload {
  name: string;
  type: ArticleType;
  image?: string;
  description?: string;
  metadata?: Record<string, any>;
}

export type UpdateArticlePayload = Partial<CreateArticlePayload>;
