import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { ClientFeedbackService } from '@client/services/feedback.service';

interface TestimonialItem {
  text: string;
  name: string;
  role: string;
  rating: number;
}

@Component({
  selector: 'app-testimonial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './testimonial.component.html',
  styleUrls: ['./testimonial.component.css'],
})
export class TestimonialComponent implements OnInit {
  @ViewChild('testimonialSlider') sliderContainer!: ElementRef<HTMLElement>;

  private feedbackService = inject(ClientFeedbackService);
  private readonly itemsPerPage = 4;

  activeIndex = signal(0);
  testimonials = signal<TestimonialItem[]>([]);
  testimonialPages = signal<TestimonialItem[][]>([]);

  ngOnInit() {
    this.feedbackService.paginate({ limit: 16 }).subscribe({
      next: (res) => {
        const items = res.data
          .filter((feedback) => !!feedback.comment && !feedback.staff_id && !!feedback.rating)
          .map((feedback) => ({
            text: feedback.comment || '',
            name: feedback.user?.fullName || 'Customer',
            role: feedback.product?.name || `${feedback.rating}/5 star`,
            rating: feedback.rating!,
          }));

        this.testimonials.set(items);
        this.testimonialPages.set(this.chunkItems(items));
        this.activeIndex.set(0);
      },
      error: () => {
        this.testimonials.set([]);
        this.testimonialPages.set([]);
      },
    });
  }

  private chunkItems(items: TestimonialItem[]): TestimonialItem[][] {
    const pages: TestimonialItem[][] = [];
    for (let i = 0; i < items.length; i += this.itemsPerPage) {
      pages.push(items.slice(i, i + this.itemsPerPage));
    }
    return pages;
  }

  scrollToIndex(index: number) {
    this.activeIndex.set(index);
    if (this.sliderContainer) {
      const container = this.sliderContainer.nativeElement;
      const slideWidth = container.offsetWidth;
      container.scrollTo({ left: slideWidth * index, behavior: 'smooth' });
    }
  }

  onScroll(event: Event) {
    const container = event.target as HTMLElement;
    const scrollLeft = container.scrollLeft;
    const slideWidth = container.offsetWidth;
    const newIndex = Math.round(scrollLeft / slideWidth);

    if (this.activeIndex() !== newIndex) {
      this.activeIndex.set(newIndex);
    }
  }
}
