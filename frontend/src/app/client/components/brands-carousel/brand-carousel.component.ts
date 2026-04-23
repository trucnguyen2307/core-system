import {
  Component,
  ElementRef,
  ViewChild,
  signal,
  HostListener,
  Inject,
  PLATFORM_ID,
  OnInit,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-brand-carousel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './brand-carousel.component.html',
  styleUrls: ['./brand-carousel.component.css'],
})
export class BrandCarouselComponent implements OnInit {
  @ViewChild('brandSlider') sliderContainer!: ElementRef;

  activePage = signal(0);
  totalPages = signal<number[]>([]);

  brands = signal([
    { id: 1, src: 'images/c-mg-1.png' },
    { id: 2, src: 'images/c-mg-2.png' },
    { id: 3, src: 'images/c-mg-3.png' },
    { id: 4, src: 'images/c-mg-1.png' },
    { id: 5, src: 'images/c-mg-2.png' },
    { id: 6, src: 'images/c-mg-3.png' },
    { id: 7, src: 'images/c-mg-1.png' },
    { id: 8, src: 'images/c-mg-2.png' },
    { id: 9, src: 'images/c-mg-3.png' },
  ]);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.calculatePages();
    } else {
      this.totalPages.set([0, 1]);
    }
  }
  @HostListener('window:resize')
  calculatePages() {
    if (!isPlatformBrowser(this.platformId)) return;

    let itemsPerPage = 5;
    if (window.innerWidth <= 480) itemsPerPage = 2;
    else if (window.innerWidth <= 767) itemsPerPage = 3;
    else if (window.innerWidth <= 991) itemsPerPage = 4;
    const pagesCount = Math.ceil(this.brands().length / itemsPerPage);
    this.totalPages.set(Array.from({ length: pagesCount }, (_, i) => i));
  }

  scrollToPage(pageIndex: number) {
    this.activePage.set(pageIndex);
    if (this.sliderContainer) {
      const container = this.sliderContainer.nativeElement;
      const scrollAmount = container.offsetWidth * pageIndex;
      container.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    }
  }

  onScroll(event: any) {
    const container = event.target;
    const newPage = Math.round(container.scrollLeft / container.offsetWidth);

    if (this.activePage() !== newPage) {
      this.activePage.set(newPage);
    }
  }
}
