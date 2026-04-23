import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService, Cart, CartItem } from '@client/services/cart.service';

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

  subtotal = computed(() =>
    (this.cart()?.cart_items ?? []).reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0,
    ),
  );

  itemCount = computed(() => this.cart()?.cart_items?.length ?? 0);

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading.set(true);
    this.cartService.getMyCart().subscribe({
      next: (cart) => {
        this.cart.set(cart);
        this.cartService.cartCount.set(cart.cart_items?.length ?? 0);
        this.isLoading.set(false);
      },
      error: () => {
        this.cart.set(null);
        this.isLoading.set(false);
      },
    });
  }

  onQuantityChange(item: CartItem, event: Event): void {
    const input = event.target as HTMLInputElement;
    const newQty = parseInt(input.value, 10);

    if (!newQty || newQty < 1) {
      input.value = String(item.quantity);
      return;
    }

    if (newQty === item.quantity) return;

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
    this.router.navigate(['/checkout']);
  }

  getItemTotal(item: CartItem): number {
    return Number(item.price) * item.quantity;
  }
}
