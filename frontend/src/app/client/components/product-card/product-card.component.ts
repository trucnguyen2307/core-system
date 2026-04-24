import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';
import { CartService } from '@client/services/cart.service';
import { toast } from 'ngx-sonner';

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

  isAddingToCart = signal(false);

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
}
