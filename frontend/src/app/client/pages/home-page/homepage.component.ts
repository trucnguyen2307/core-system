import { Component } from '@angular/core';
import { BrandCarouselComponent } from '@client/components/brands-carousel/brand-carousel.component';
import { TestimonialComponent } from '@client/components/testimonial/testimonial.component';

@Component({
  selector: 'app-homepage',
  standalone: true,
  templateUrl: './homepage.component.html',
  imports: [BrandCarouselComponent, TestimonialComponent],
})
export class HomepageComponent {}
