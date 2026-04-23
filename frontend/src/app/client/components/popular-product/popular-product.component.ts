import { Component, OnInit, inject, signal, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientProductService } from '@client/services/product.service';
import { QuickViewService } from '@client/components/quickview/quickview.service';
import { Product } from '@admin/pages/products/model/product.model';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-popular-product',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './popular-product.component.html',
  styleUrls: ['./popular-product.component.css'],
})
export class PopularProductsComponent implements OnInit {
  popularProducts = signal<Product[]>([]);

  private productService = inject(ClientProductService);
  private quickViewService = inject(QuickViewService);

  @ViewChild('sliderContainer') sliderContainer!: ElementRef;

  ngOnInit() {
    this.loadPopularProducts();
  }

  loadPopularProducts() {
    this.productService.paginate({ limit: 8, sortBy: 'price', order: 'ASC' }).subscribe({
      next: (res) => this.popularProducts.set(res.data),
    });
  }

  openQuickView(product: Product) {
    this.quickViewService.open(product);
  }

  scrollLeft() {
    if (this.sliderContainer) {
      this.sliderContainer.nativeElement.scrollBy({ left: -300, behavior: 'smooth' });
    }
  }

  scrollRight() {
    if (this.sliderContainer) {
      this.sliderContainer.nativeElement.scrollBy({ left: 300, behavior: 'smooth' });
    }
  }
}
