import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '@client/services/cart.service';
import { Cart, PaymentMethod, DeliveryMethod, OrderResult } from '@client/model/cart.model';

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

  // Payment form (online)
  showOtpStep = signal(false);
  otpPendingMessage = signal('');
  otpValue = '';
  bankAccount = '';
  bankName = '';
  otpError = signal('');
  isVerifyingOtp = signal(false);

  form = this.fb.group({
    shipping_address: ['', Validators.required],
    receiver_name: [''],
    receiver_phone: [''],
  });

  subtotal = computed(() => {
    const ids = this.selectedItemIds();
    const items = (this.cart()?.cart_items ?? []).filter(
      (item) => ids.length === 0 || ids.includes(item.id),
    );
    return items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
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

  placeOrder(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.selectedPayment() || !this.selectedDelivery()) return;

    this.isSubmitting.set(true);
    const { shipping_address, receiver_name, receiver_phone } = this.form.value;

    this.cartService
      .checkout({
        shipping_address: shipping_address!,
        payment_method_id: this.selectedPayment()!.id,
        delivery_method_id: this.selectedDelivery()!.id,
        receiver_name: receiver_name || undefined,
        receiver_phone: receiver_phone || undefined,
        selected_item_ids: this.selectedItemIds().length ? this.selectedItemIds() : undefined,
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          if (res.pending) {
            this.otpPendingMessage.set(res.message ?? 'OTP đã được gửi đến email của bạn.');
            this.otpValue = '';
            this.otpError.set('');
            this.showOtpStep.set(true);
          } else {
            this.orderResult.set(res.order!);
            this.cartService.cartCount.set(0);
          }
        },
        error: () => this.isSubmitting.set(false),
      });
  }

  confirmOtp(): void {
    const otp = this.otpValue?.trim();
    const account = this.bankAccount?.trim();
    const bank = this.bankName?.trim();

    if (!account) { this.otpError.set('Vui lòng nhập số tài khoản.'); return; }
    if (!bank) { this.otpError.set('Vui lòng nhập tên ngân hàng.'); return; }
    if (!otp || otp.length !== 6) { this.otpError.set('Vui lòng nhập đủ 6 chữ số OTP.'); return; }

    this.isVerifyingOtp.set(true);
    this.otpError.set('');

    this.cartService.verifyPaymentOtp(otp, account, bank).subscribe({
      next: (res) => {
        this.isVerifyingOtp.set(false);
        this.showOtpStep.set(false);
        this.orderResult.set(res.order!);
        this.cartService.cartCount.set(0);
      },
      error: (err) => {
        this.isVerifyingOtp.set(false);
        this.otpError.set(
          err?.error?.message ?? 'Mã OTP không hợp lệ. Vui lòng thử lại.',
        );
      },
    });
  }

  cancelOtp(): void {
    this.showOtpStep.set(false);
    this.otpValue = '';
    this.bankAccount = '';
    this.bankName = '';
    this.otpError.set('');
  }

  backToCart(): void {
    this.router.navigate(['/cart']);
  }

  continueShopping(): void {
    this.router.navigate(['/product-category']);
  }
}
