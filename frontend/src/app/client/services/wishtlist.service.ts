import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Product } from '@admin/pages/products/model/product.model';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  wishlistItems = signal<Product[]>([]);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.loadFromLocalStorage();
  }
  private loadFromLocalStorage() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('boshop_wishlist');
      if (stored) {
        try {
          this.wishlistItems.set(JSON.parse(stored));
        } catch (e) {
          console.error('Lỗi parse wishlist localStorage', e);
        }
      }
    }
  }

  toggleWishlist(product: Product) {
    const currentList = this.wishlistItems();
    const index = currentList.findIndex((p) => p.id === product.id);

    let newList = [];
    if (index > -1) {
      newList = currentList.filter((p) => p.id !== product.id);
    } else {
      newList = [product, ...currentList];
    }

    this.wishlistItems.set(newList);
    this.saveToLocalStorage(newList);
  }
  isInWishlist(productId: number): boolean {
    return this.wishlistItems().some((p) => p.id === productId);
  }
  private saveToLocalStorage(list: Product[]) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('boshop_wishlist', JSON.stringify(list));
    }
  }
}
