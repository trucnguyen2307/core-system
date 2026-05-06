import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { Blog } from '@client/model/blog.model';
import { ClientBlogService } from '@client/services/blog.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-knowledge-share',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './knowledge-share.component.html',
  styleUrls: ['./knowledge-share.component.css'],
})
export class KnowledgeShareComponent implements OnInit {
  blogs = signal<Blog[]>([]);
  isLoading = signal(true);

  @ViewChild('sliderContainer') sliderContainer?: ElementRef<HTMLElement>;

  private readonly blogService = inject(ClientBlogService);

  ngOnInit(): void {
    this.loadBlogs();
  }

  loadBlogs(): void {
    this.isLoading.set(true);
    this.blogService.paginate({ page: 1, limit: 8 }).subscribe({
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

  getAuthorName(blog: Blog): string {
    return blog.staff?.name || blog.staff?.email || 'Admin';
  }

  getImageUrl(blog: Blog): string {
    if (!blog.image_url) return 'images/no-image.jpg';
    if (blog.image_url.startsWith('http') || blog.image_url.startsWith('/')) {
      return blog.image_url;
    }
    if (blog.image_url.startsWith('uploads/')) {
      return `${environment.apiSocket}/${blog.image_url}`;
    }
    return `/${blog.image_url}`;
  }

  getDay(blog: Blog): string {
    const date = this.getCreatedDate(blog);
    return date.getDate().toString().padStart(2, '0');
  }

  getMonth(blog: Blog): string {
    return this.getCreatedDate(blog).toLocaleString('en-US', { month: 'long' });
  }

  private getCreatedDate(blog: Blog): Date {
    const value = blog.createdAt ? new Date(blog.createdAt) : new Date();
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
