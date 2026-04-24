import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '@client/services/cart.service';
import { Cart, CartItem } from '@client/model/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);
  private router = inject(Router);

  cart = signal<Cart | null>(null);
  isLoading = signal(true);
  removingItemId = signal<string | null>(null);
  updatingItemId = signal<string | null>(null);
  stockErrorItemId = signal<string | null>(null);

  selectedIds = signal<Set<string>>(new Set());

  subtotal = computed(() =>
    (this.cart()?.cart_items ?? [])
      .filter((item) => this.selectedIds().has(item.id))
      .reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
  );

  itemCount = computed(() => this.cart()?.cart_items?.length ?? 0);

  allSelected = computed(() => {
    const items = this.cart()?.cart_items ?? [];
    return items.length > 0 && items.every((item) => this.selectedIds().has(item.id));
  });

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading.set(true);
    this.cartService.getMyCart().subscribe({
      next: (cart) => {
        this.cart.set(cart);
        this.cartService.cartCount.set(cart.cart_items?.length ?? 0);
        // Mặc định chọn tất cả
        this.selectedIds.set(new Set(cart.cart_items?.map((i) => i.id) ?? []));
        this.isLoading.set(false);
      },
      error: () => {
        this.cart.set(null);
        this.isLoading.set(false);
      },
    });
  }

  toggleSelect(item: CartItem): void {
    const current = new Set(this.selectedIds());
    current.has(item.id) ? current.delete(item.id) : current.add(item.id);
    this.selectedIds.set(current);
  }

  toggleSelectAll(): void {
    const items = this.cart()?.cart_items ?? [];
    if (this.allSelected()) {
      this.selectedIds.set(new Set());
    } else {
      this.selectedIds.set(new Set(items.map((i) => i.id)));
    }
  }

  isSelected(item: CartItem): boolean {
    return this.selectedIds().has(item.id);
  }

  onQuantityChange(item: CartItem, event: Event): void {
    const input = event.target as HTMLInputElement;
    const newQty = parseInt(input.value, 10);
    if (!newQty || newQty < 1) {
      input.value = String(item.quantity);
      return;
    }
    if (newQty === item.quantity) return;

    const stock = item.product?.stock ?? 0;
    if (newQty > stock) {
      input.value = String(item.quantity);
      this.stockErrorItemId.set(item.id);
      setTimeout(() => this.stockErrorItemId.set(null), 3000);
      return;
    }

    this.updatingItemId.set(item.id);
    this.cartService.updateCartItem(item.id, newQty).subscribe({
      next: () => {
        this.updatingItemId.set(null);
        this.loadCart();
      },
      error: () => {
        this.updatingItemId.set(null);
        input.value = String(item.quantity);
      },
    });
  }

  removeItem(item: CartItem): void {
    this.removingItemId.set(item.id);
    this.cartService.removeCartItem(item.id).subscribe({
      next: () => {
        this.removingItemId.set(null);
        this.loadCart();
      },
      error: () => this.removingItemId.set(null),
    });
  }

  proceedToCheckout(): void {
    if (this.selectedIds().size === 0) return;
    this.router.navigate(['/checkout'], {
      state: { selectedIds: Array.from(this.selectedIds()) },
    });
  }

  getItemTotal(item: CartItem): number {
    return Number(item.price) * item.quantity;
  }
}
