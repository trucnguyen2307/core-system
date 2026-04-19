// 1. Import thêm Inject, PLATFORM_ID và isPlatformBrowser
import { Component } from '@angular/core';

declare var $: any;

@Component({
  selector: 'app-brand-carousel',
  standalone: true,
  templateUrl: './brand-carousel.component.html',
})
export class BrandCarouselComponent {}
