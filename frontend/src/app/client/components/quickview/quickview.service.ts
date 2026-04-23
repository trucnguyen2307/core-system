import { Injectable, signal } from '@angular/core';
import { Product } from '@admin/pages/products/model/product.model';

@Injectable({
  providedIn: 'root',
})
export class QuickViewService {
  // Dùng signal để quản lý trạng thái toàn cục
  isOpen = signal(false);
  product = signal<Product | null>(null);

  open(p: Product) {
    this.product.set(p);
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
    this.product.set(null);
  }
}
