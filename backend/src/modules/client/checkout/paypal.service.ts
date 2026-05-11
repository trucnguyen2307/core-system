import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as paypalSdk from '@paypal/checkout-server-sdk';

export interface PaypalOrderItem {
  name: string;
  quantity: number;
  unitAmountVnd: number;
}

export interface PaypalOrderPayload {
  items: PaypalOrderItem[];
  shippingAmountVnd: number;
}

@Injectable()
export class PaypalService {
  private client: paypalSdk.core.PayPalHttpClient;

  constructor(private readonly configService: ConfigService) {
    const clientId = this.configService.get<string>('payment.paypal.clientId')!;
    const secret = this.configService.get<string>('payment.paypal.secret')!;
    const environment = new paypalSdk.core.SandboxEnvironment(clientId, secret);
    this.client = new paypalSdk.core.PayPalHttpClient(environment);
  }

  async createOrder(payload: PaypalOrderPayload): Promise<string> {
    const paypalItems = payload.items.map((item) => ({
      name: this.limitText(item.name, 127),
      quantity: String(item.quantity),
      unit_amount: {
        currency_code: 'USD',
        value: this.formatVndAsUsd(item.unitAmountVnd),
      },
    }));

    const itemTotal = payload.items.reduce(
      (sum, item) => sum + this.toUsdCents(item.unitAmountVnd) * item.quantity,
      0,
    );
    const shippingTotal = this.toUsdCents(payload.shippingAmountVnd);
    const total = itemTotal + shippingTotal;

    const request = new paypalSdk.orders.OrdersCreateRequest();
    request.prefer('return=minimal');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: 'USD',
            value: this.fromCents(total),
            breakdown: {
              item_total: {
                currency_code: 'USD',
                value: this.fromCents(itemTotal),
              },
              shipping: {
                currency_code: 'USD',
                value: this.fromCents(shippingTotal),
              },
            },
          },
          items: paypalItems,
        },
      ],
    });
    const response = await this.client.execute(request);
    return response.result.id as string;
  }

  async captureOrder(paypalOrderId: string): Promise<boolean> {
    const request = new paypalSdk.orders.OrdersCaptureRequest(paypalOrderId);
    (request as any).requestBody({});
    const response = await this.client.execute(request);
    return response.result.status === 'COMPLETED';
  }

  private formatVndAsUsd(amountVnd: number): string {
    return this.fromCents(this.toUsdCents(amountVnd));
  }

  private toUsdCents(amountVnd: number): number {
    const usd = Number(amountVnd || 0) / 25000;
    return Math.max(1, Math.round(usd * 100));
  }

  private fromCents(cents: number): string {
    return (cents / 100).toFixed(2);
  }

  private limitText(value: string, maxLength: number): string {
    return value.length > maxLength ? value.slice(0, maxLength) : value;
  }
}
