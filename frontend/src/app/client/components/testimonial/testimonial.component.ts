// 1. Import thêm Inject, PLATFORM_ID và isPlatformBrowser
import { Component } from '@angular/core';

declare var $: any;

@Component({
  selector: 'app-testimonial',
  standalone: true,
  templateUrl: './testimonial.component.html',
})
export class TestimonialComponent {}
