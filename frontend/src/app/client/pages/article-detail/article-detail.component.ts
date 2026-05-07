import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Article } from '@admin/pages/articles/model/article.model';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';
import { ClientArticleService } from '@client/services/article.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, BreadcrumbComponent],
  templateUrl: './article-detail.component.html',
  styleUrls: ['./article-detail.component.css'],
})
export class ArticleDetailComponent implements OnInit {
  article = signal<Article | null>(null);
  isLoading = signal(true);

  private route = inject(ActivatedRoute);
  private articleService = inject(ClientArticleService);

  breadcrumbData = signal<BreadcrumbItem[]>([
    { label: 'Home', link: '/' },
    { label: 'Articles', link: '/' },
  ]);

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadArticle(id);
      }
    });
  }

  loadArticle(id: number) {
    this.isLoading.set(true);
    this.articleService.getById(id).subscribe({
      next: (res: any) => {
        const data = res?.data ?? res;
        this.article.set(data?.id ? data : null);
        this.breadcrumbData.set([
          { label: 'Home', link: '/' },
          { label: this.getTypeLabel(data?.type), link: '/' },
          { label: data?.name || 'Article Detail' },
        ]);
        this.isLoading.set(false);
      },
      error: () => {
        this.article.set(null);
        this.isLoading.set(false);
      },
    });
  }

  getImageUrl(article: Article | null): string {
    if (!article?.image) return 'images/no-image.jpg';
    if (article.image.startsWith('http') || article.image.startsWith('/')) {
      return article.image;
    }
    if (article.image.startsWith('uploads/')) {
      return `${environment.apiSocket}/${article.image}`;
    }
    return `/${article.image}`;
  }

  getTypeLabel(type?: string): string {
    if (!type) return 'Article';
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  getCreatedDate(article: Article | null): string {
    const createdAt = article?.createdAt ?? article?.created_at;
    if (!createdAt) return '';

    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
  }

  getReadingMinutes(article: Article | null): number {
    const text = article?.description?.replace(/<[^>]*>/g, ' ') ?? '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 220));
  }
}
