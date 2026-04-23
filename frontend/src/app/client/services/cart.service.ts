import { Injectable, signal } from '@angular/core';
import { Observable, map } from 'rxjs';
import { BaseService } from '@core/services/base.service';
import { PaginatedResponse } from '@models/pagination-model';

export interface CartProduct {
  id: number;
  name: string;
  image_url: string | null;
  price: number;
  stock: number;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: number;
  quantity: number;
  price: number;
  product?: CartProduct;
}

export interface Cart {
  id: string;
  user_id: string;
  status: string;
  cart_items: CartItem[];
}

export interface PaymentMethod {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface DeliveryMethod {
  id: number;
  code: string;
  name: string;
  price: number;
  estimated_time: string;
  is_active: boolean;
}

export interface CheckoutPayload {
  shipping_address: string;
  payment_method_id: number;
  delivery_method_id: number;
  receiver_name?: string;
  receiver_phone?: string;
}

export interface OrderResult {
  id: string;
  order_code: string;
  status: string;
  total_amount: number;
  delivery_price: number;
  shipping_address: string;
  receiver_name?: string;
  receiver_phone?: string;
  payment_method?: PaymentMethod;
  delivery_method?: DeliveryMethod;
}

@Injectable({ providedIn: 'root' })
export class CartService extends BaseService {
  private readonly cartBase = '/client/cart';
  private readonly itemBase = '/client/cart-item';

  cartCount = signal<number>(0);

  getMyCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.baseUrl}${this.cartBase}/my-cart`);
  }

  addToCart(product_id: number, quantity: number): Observable<Cart> {
    return this.http.post<Cart>(`${this.baseUrl}${this.cartBase}/add`, {
      product_id,
      quantity,
    });
  }

  updateCartItem(id: string, quantity: number): Observable<CartItem> {
    return this.http.put<CartItem>(`${this.baseUrl}${this.itemBase}/${id}`, { quantity });
  }

  removeCartItem(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.http.delete<{ id: string; deleted: boolean }>(
      `${this.baseUrl}${this.itemBase}/${id}`,
    );
  }

  checkout(payload: CheckoutPayload): Observable<OrderResult> {
    return this.http.post<OrderResult>(`${this.baseUrl}${this.cartBase}/checkout`, payload);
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
