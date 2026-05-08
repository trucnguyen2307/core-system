import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { BaseService } from '@core/services/base.service';
import { PaginatedResponse } from '@models/pagination-model';
import { AuthService } from '@/auth/auth.service';
import {
  Cart,
  CartItem,
  CheckoutPayload,
  DeliveryMethod,
  OrderResult,
  PaymentMethod,
} from '@client/model/cart.model';

export type { Cart, CartItem, CartProduct, PaymentMethod, DeliveryMethod, CheckoutPayload, OrderResult } from '@client/model/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService extends BaseService {
  private readonly cartBase = '/client/cart';
  private readonly itemBase = '/client/cart-item';
  private readonly loginRequiredMessage = 'You need login to buy';

  private authService = inject(AuthService);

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
      return throwError(() => ({
        message: this.loginRequiredMessage,
        error: { message: this.loginRequiredMessage },
      }));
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

  placeOrder(payload: CheckoutPayload): Observable<OrderResult> {
    return this.http.post<OrderResult>(`${this.baseUrl}/client/checkout/place-order`, payload);
  }

  createPaypalOrder(payload: CheckoutPayload): Observable<{ paypalOrderId: string }> {
    return this.http.post<{ paypalOrderId: string }>(
      `${this.baseUrl}/client/checkout/paypal/create-order`,
      payload,
    );
  }

  capturePaypalOrder(paypalOrderId: string): Observable<OrderResult> {
    return this.http.post<OrderResult>(
      `${this.baseUrl}/client/checkout/paypal/capture-order`,
      { paypal_order_id: paypalOrderId },
    );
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
