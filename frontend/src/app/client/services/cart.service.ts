import { Injectable, signal } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { BaseService } from '@core/services/base.service';
import { PaginatedResponse } from '@models/pagination-model';
import { AuthService } from '@/auth/auth.service';
import {
  Cart,
  CartItem,
  CheckoutPayload,
  CheckoutResponse,
  DeliveryMethod,
  OrderResult,
  PaymentMethod,
} from '@client/model/cart.model';

export type { Cart, CartItem, CartProduct, PaymentMethod, DeliveryMethod, CheckoutPayload, OrderResult, CheckoutResponse } from '@client/model/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService extends BaseService {
  private readonly cartBase = '/client/cart';
  private readonly itemBase = '/client/cart-item';

  private authService = inject(AuthService);
  private router = inject(Router);

  cartCount = signal<number>(0);

  getMyCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.baseUrl}${this.cartBase}/my-cart`).pipe(
      catchError((err) => {
        if (err.status === 404) {
          return of({ cart_items: [] } as unknown as Cart);
        }

        return throwError(() => err);
      }),
    );
  }

  addToCart(product_id: number, quantity: number): Observable<Cart> {
    if (!this.authService.currentUser()) {
      this.router.navigate(['/login']);
      return throwError(() => new Error('Vui lòng đăng nhập để thêm vào giỏ hàng.'));
    }
    return this.http.post<Cart>(`${this.baseUrl}${this.cartBase}/add`, { product_id, quantity });
  }

  updateCartItem(id: string, quantity: number): Observable<CartItem> {
    return this.http.put<CartItem>(`${this.baseUrl}${this.itemBase}/${id}`, { quantity });
  }

  removeCartItem(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.http.delete<{ id: string; deleted: boolean }>(
      `${this.baseUrl}${this.itemBase}/${id}`,
    );
  }

  checkout(payload: CheckoutPayload): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.baseUrl}/client/checkout`, payload);
  }

  verifyPaymentOtp(otp: string, bank_account: string, bank_name: string): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.baseUrl}/client/checkout/verify-payment-otp`, { otp, bank_account, bank_name });
  }

  getPaymentMethods(): Observable<PaymentMethod[]> {
    return this.getPaginated<PaymentMethod>('/client/cart/payment-methods', { limit: 100 }).pipe(
      map((res: PaginatedResponse<PaymentMethod>) => res.data.filter((m) => m.is_active)),
    );
  }

  getDeliveryMethods(): Observable<DeliveryMethod[]> {
    return this.getPaginated<DeliveryMethod>('/client/cart/delivery-methods', { limit: 100 }).pipe(
      map((res: PaginatedResponse<DeliveryMethod>) => res.data.filter((m) => m.is_active)),
    );
  }

  refreshCount(): void {
    this.getMyCart().subscribe({
      next: (cart) => this.cartCount.set(cart.cart_items?.length ?? 0),
      error: () => this.cartCount.set(0),
    });
  }
}
