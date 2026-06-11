import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';
import { CartService } from '@client/services/cart.service';
import { WishlistService } from '@client/services/wishtlist.service';
import { toast } from 'ngx-sonner';
import { normalizeImageUrl } from '@core/utils/image-url.util';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css'],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() quickViewClick = new EventEmitter<Product>();
  @Input() viewMode: 'grid' | 'list' = 'grid';

  private cartService = inject(CartService);
  private wishlistService = inject(WishlistService);

  isAddingToCart = signal(false);

  getImageUrl(url: string | null | undefined): string {
    return normalizeImageUrl(url);
  }

  onQuickViewClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.quickViewClick.emit(this.product);
  }

  onAddToCart(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (this.isAddingToCart()) return;

    this.isAddingToCart.set(true);
    this.cartService.addToCart(this.product.id, 1).subscribe({
      next: () => {
        this.cartService.refreshCount();
        this.isAddingToCart.set(false);
        toast.success('Đã thêm vào giỏ hàng!', { description: this.product.name });
      },
      error: (err) => {
        this.isAddingToCart.set(false);
        toast.error(err?.error?.message ?? 'Thêm vào giỏ hàng thất bại');
      },
    });
  }

  onToggleWishlist(event: Event) {
    event.preventDefault();
    event.stopPropagation();

    this.wishlistService.toggleWishlist(this.product);

    if (this.isInWishlist()) {
      toast.success('Added to wishlist', { description: this.product.name });
    } else {
      toast.info('Removed from wishlist', { description: this.product.name });
    }
  }

  isInWishlist(): boolean {
    return this.wishlistService.isInWishlist(this.product.id);
  }
}
