import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-slider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.css'],
})
export class SliderComponent implements OnInit, OnDestroy {
  slides = [
    {
      id: 1,
      image: '/images/slider-5.png',
      price: 2499000,
      subtitle: 'The Latest Winter Products for 2026',
      title: 'look hot with 2026 style',
    },
    {
      id: 2,
      image: '/images/slider-2.png',
      price: 3249000,
      subtitle: 'New Spring Collection 2026',
      title: 'fresh vibes spring style',
    },
    {
      id: 3,
      image: '/images/slider-3.png',
      price: 3999000,
      subtitle: 'Premium Streetwear Series',
      title: 'urban fashion trend 2026',
    },
  ];

  currentIndex = 0;
  intervalId: any;

  ngOnInit() {
    this.intervalId = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.slides.length;
  }

  prevSlide() {
    this.currentIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
  }
}
