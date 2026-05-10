import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Article, ArticleType } from '@admin/pages/articles/model/article.model';
import { ClientArticleService } from '@client/services/article.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-knowledge-share',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './knowledge-share.component.html',
  styleUrls: ['./knowledge-share.component.css'],
})
export class KnowledgeShareComponent implements OnInit {
  blogs = signal<Article[]>([]);
  isLoading = signal(true);

  @ViewChild('sliderContainer') sliderContainer?: ElementRef<HTMLElement>;

  private readonly articleService = inject(ClientArticleService);

  ngOnInit(): void {
    this.loadBlogs();
  }

  loadBlogs(): void {
    this.isLoading.set(true);
    this.articleService.paginate({ page: 1, limit: 8, type: ArticleType.BLOG }).subscribe({
      next: (res) => this.blogs.set(res.data),
      error: () => this.blogs.set([]),
      complete: () => this.isLoading.set(false),
    });
  }

  scrollLeft(): void {
    this.scrollSlider(-1);
  }

  scrollRight(): void {
    this.scrollSlider(1);
  }

  getAuthorName(blog: Article): string {
    return blog.metadata?.['author'] || 'Admin';
  }

  getImageUrl(blog: Article): string {
    if (!blog.image) return 'images/no-image.jpg';
    if (blog.image.startsWith('http') || blog.image.startsWith('/')) {
      return blog.image;
    }
    if (blog.image.startsWith('uploads/')) {
      return `${environment.apiSocket}/${blog.image}`;
    }
    return `/${blog.image}`;
  }

  getDay(blog: Article): string {
    const date = this.getCreatedDate(blog);
    return date.getDate().toString().padStart(2, '0');
  }

  getMonth(blog: Article): string {
    return this.getCreatedDate(blog).toLocaleString('en-US', { month: 'long' });
  }

  private getCreatedDate(blog: Article): Date {
    const createdAt = blog.createdAt ?? blog.created_at;
    const value = createdAt ? new Date(createdAt) : new Date();
    return Number.isNaN(value.getTime()) ? new Date() : value;
  }

  private scrollSlider(direction: -1 | 1): void {
    const container = this.sliderContainer?.nativeElement;
    if (!container) return;

    const firstItem = container.querySelector<HTMLElement>('.knowledge-slider-item');
    const distance = firstItem ? firstItem.offsetWidth + 30 : 360;
    container.scrollBy({ left: direction * distance, behavior: 'smooth' });
  }
}
