import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { loadScript } from '@paypal/paypal-js';
import { CartService } from '@client/services/cart.service';
import {
  Cart,
  PaymentMethod,
  DeliveryMethod,
  OrderResult,
  CheckoutPayload,
} from '@client/model/cart.model';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  private cartService = inject(CartService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  cart = signal<Cart | null>(null);
  selectedItemIds = signal<string[]>([]);
  paymentMethods = signal<PaymentMethod[]>([]);
  deliveryMethods = signal<DeliveryMethod[]>([]);
  selectedPayment = signal<PaymentMethod | null>(null);
  selectedDelivery = signal<DeliveryMethod | null>(null);
  isLoading = signal(true);
  isSubmitting = signal(false);
  orderResult = signal<OrderResult | null>(null);

  showPaypalStep = signal(false);
  paypalOrderId = signal('');
  paypalLoading = signal(false);
  paypalError = signal('');

  form = this.fb.group({
    shipping_address: ['', Validators.required],
    receiver_name: ['', Validators.required],
    receiver_phone: ['', Validators.required],
  });

  subtotal = computed(() => {
    const ids = this.selectedItemIds();
    return (this.cart()?.cart_items ?? [])
      .filter((item) => ids.length === 0 || ids.includes(item.id))
      .reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  });

  deliveryPrice = computed(() => Number(this.selectedDelivery()?.price ?? 0));
  total = computed(() => this.subtotal() + this.deliveryPrice());

  ngOnInit(): void {
    const nav = history.state;
    if (nav?.selectedIds?.length) {
      this.selectedItemIds.set(nav.selectedIds);
    }
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);

    this.cartService.getMyCart().subscribe({
      next: (cart) => {
        if (!cart?.cart_items?.length) {
          this.router.navigate(['/cart']);
          return;
        }
        this.cart.set(cart);
      },
      error: () => this.router.navigate(['/cart']),
    });

    this.cartService.getPaymentMethods().subscribe({
      next: (methods) => {
        this.paymentMethods.set(methods);
        if (methods.length) this.selectedPayment.set(methods[0]);
      },
    });

    this.cartService.getDeliveryMethods().subscribe({
      next: (methods) => {
        this.deliveryMethods.set(methods);
        if (methods.length) this.selectedDelivery.set(methods[0]);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  selectPayment(method: PaymentMethod): void {
    this.selectedPayment.set(method);
  }

  selectDelivery(method: DeliveryMethod): void {
    this.selectedDelivery.set(method);
  }

  isCash(): boolean {
    return this.selectedPayment()?.code?.toUpperCase() === 'CASH';
  }

  isPaypal(): boolean {
    return this.selectedPayment()?.code?.toUpperCase() === 'PAYPAL';
  }

  placeOrder(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.selectedPayment() || !this.selectedDelivery()) return;

    const payload = this.buildPayload();

    if (this.isCash()) {
      this.isSubmitting.set(true);
      this.cartService.placeOrder(payload).subscribe({
        next: (order) => {
          this.isSubmitting.set(false);
          this.orderResult.set(order);
          this.cartService.cartCount.set(0);
        },
        error: () => this.isSubmitting.set(false),
      });
      return;
    }

    if (this.isPaypal()) {
      this.isSubmitting.set(true);
      this.cartService.createPaypalOrder(payload).subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.paypalOrderId.set(res.paypalOrderId);
          this.paypalError.set('');
          this.showPaypalStep.set(true);
          setTimeout(() => this.initPaypalButtons(), 100);
        },
        error: () => this.isSubmitting.set(false),
      });
    }
  }

  private buildPayload(): CheckoutPayload {
    const { shipping_address, receiver_name, receiver_phone } = this.form.value;
    return {
      shipping_address: shipping_address!,
      payment_method_id: this.selectedPayment()!.id,
      delivery_method_id: this.selectedDelivery()!.id,
      receiver_name: receiver_name || undefined,
      receiver_phone: receiver_phone || undefined,
      selected_item_ids: this.selectedItemIds().length ? this.selectedItemIds() : undefined,
    };
  }

  private async initPaypalButtons(): Promise<void> {
    this.paypalLoading.set(true);
    this.paypalError.set('');

    try {
      const paypal = await loadScript({ clientId: environment.keys.paypalPublicKey });
      if (!paypal?.Buttons) throw new Error('Failed to load PayPal SDK.');

      this.paypalLoading.set(false);

      await paypal
        .Buttons({
          createOrder: () => Promise.resolve(this.paypalOrderId()),

          onApprove: async () => {
            this.paypalLoading.set(true);
            this.cartService.capturePaypalOrder(this.paypalOrderId()).subscribe({
              next: (order) => {
                this.paypalLoading.set(false);
                this.showPaypalStep.set(false);
                this.orderResult.set(order);
                this.cartService.cartCount.set(0);
              },
              error: (err) => {
                this.paypalLoading.set(false);
                this.paypalError.set(err?.error?.message || 'Payment failed. Please try again.');
              },
            });
          },

          onCancel: () => {
            this.cancelPaypal();
          },

          onError: () => {
            this.paypalError.set('An error occurred with PayPal. Please try again.');
          },
        })
        .render('#paypal-button-container');
    } catch {
      this.paypalLoading.set(false);
      this.paypalError.set('Unable to load PayPal. Please try again.');
    }
  }

  cancelPaypal(): void {
    this.showPaypalStep.set(false);
    this.paypalOrderId.set('');
    this.paypalError.set('');
  }

  backToCart(): void {
    this.router.navigate(['/cart']);
  }

  continueShopping(): void {
    this.router.navigate(['/product-category']);
  }
}
