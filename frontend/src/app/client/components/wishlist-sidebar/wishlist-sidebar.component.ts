import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';
import { WishlistService } from '@client/services/wishtlist.service';

@Component({
  selector: 'app-wishlist-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wishlist-sidebar.component.html',
  styleUrls: ['./wishlist-sidebar.component.css'],
})
export class WishlistSidebarComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  wishlistService = inject(WishlistService);
  private router = inject(Router);

  wishlistCount() {
    return this.wishlistService.wishlistItems().length;
  }

  closeSidebar() {
    this.close.emit();
  }

  goToProduct(id: number) {
    this.router.navigate(['/product-detail', id]);
    this.closeSidebar();
  }

  removeFromWishlist(product: Product, event?: Event) {
    if (event) event.stopPropagation();
    this.wishlistService.toggleWishlist(product);
  }
}
