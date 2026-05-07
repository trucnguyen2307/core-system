import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Article, ArticleType } from '@admin/pages/articles/model/article.model';
import { ClientArticleService } from '@client/services/article.service';
import { SectionFactsComponent } from './components/section-facts/section-facts.component';
import { SectionTeamComponent } from './components/section-team/section-team.component';

interface TimelineMilestone {
  marker: string;
  content: string;
}

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SectionTeamComponent, SectionFactsComponent],
  templateUrl: './about-page.component.html',
  styleUrls: ['./about-page.component.css'],
})
export class AboutPageComponent implements OnInit {
  private articleService = inject(ClientArticleService);

  aboutArticle = signal<Article | null>(null);
  introduceArticles = signal<Article[]>([]);
  timelineArticles = signal<Article[]>([]);

  constructor() {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  ngOnInit() {
    this.articleService.paginate({ limit: 100 }).subscribe({
      next: (res) => {
        const allArticles = res.data;
        const articleItems = allArticles.filter((a) => a.type === ArticleType.ARTICLE);

        const about = articleItems[0];
        if (about) this.aboutArticle.set(about);

        this.introduceArticles.set(articleItems.slice(1));
        this.timelineArticles.set(allArticles.filter((a) => a.type === ArticleType.TIMELINE));
      },
    });
  }

  getTimelineMilestones(timeline: Article): TimelineMilestone[] {
    const text = this.toPlainText(timeline.description || '');
    if (!text) {
      return [{ marker: timeline.name, content: 'No timeline detail available.' }];
    }

    const markerPattern = /(?:^|\s)((?:Year\s+\d+)|(?:19|20)\d{2})\s*[-\u2013\u2014]\s*/gi;
    const matches = Array.from(text.matchAll(markerPattern));

    if (matches.length === 0) {
      return [{ marker: timeline.name, content: text }];
    }

    return matches.map((match, index) => {
      const nextMatch = matches[index + 1];
      const start = (match.index ?? 0) + match[0].length;
      const end = nextMatch?.index ?? text.length;

      return {
        marker: match[1],
        content: text.slice(start, end).trim(),
      };
    });
  }

  private toPlainText(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/p>/gi, ' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
