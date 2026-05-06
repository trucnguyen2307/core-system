import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// Nhớ import đúng đường dẫn service và model của bạn ở public app nhé

import { SectionTeamComponent } from './components/section-team/section-team.component';
import { SectionFactsComponent } from './components/section-facts/section-facts.component';
import { Article, ArticleType } from '@admin/pages/articles/model/article.model';
import { ClientArticleService } from '@client/services/article.service';
// Tạm thời comment SectionHistoryComponent lại để tự tay render dữ liệu động
// import { SectionHistoryComponent } from './components/section-history/section-history.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SectionTeamComponent, SectionFactsComponent],
  templateUrl: './about-page.component.html',
})
export class AboutPageComponent implements OnInit {
  private articleService = inject(ClientArticleService);

  // Khởi tạo các "giỏ" chứa dữ liệu theo từng loại
  aboutArticle = signal<Article | null>(null);
  introduceArticles = signal<Article[]>([]);
  timelineArticles = signal<Article[]>([]);

  constructor() {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  ngOnInit() {
    // Gọi API lấy bài viết (Giả sử lấy tối đa 100 bài để dư xài cho trang About)
    this.articleService.paginate({ limit: 100 }).subscribe({
      next: (res) => {
        const allArticles = res.data;

        // 1. Lọc bài viết có type là ABOUT (Thường chỉ có 1 bài nên dùng find)
        const about = allArticles.find((a) => a.type === ArticleType.ABOUT);
        if (about) this.aboutArticle.set(about);

        // 2. Lọc danh sách bài viết INTRODUCE
        const intros = allArticles.filter((a) => a.type === ArticleType.INTRODUCE);
        this.introduceArticles.set(intros);

        // 3. Lọc danh sách bài viết TIMELINE
        const timelines = allArticles.filter((a) => a.type === ArticleType.TIMELINE);
        this.timelineArticles.set(timelines);
      },
    });
  }
}
