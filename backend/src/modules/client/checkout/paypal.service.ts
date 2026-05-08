import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as paypalSdk from '@paypal/checkout-server-sdk';

@Injectable()
export class PaypalService {
  private client: paypalSdk.core.PayPalHttpClient;

  constructor(private readonly configService: ConfigService) {
    const clientId = this.configService.get<string>('payment.paypal.clientId')!;
    const secret = this.configService.get<string>('payment.paypal.secret')!;
    const environment = new paypalSdk.core.SandboxEnvironment(clientId, secret);
    this.client = new paypalSdk.core.PayPalHttpClient(environment);
  }

  async createOrder(amountUSD: string): Promise<string> {
    const request = new paypalSdk.orders.OrdersCreateRequest();
    request.prefer('return=minimal');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{ amount: { currency_code: 'USD', value: amountUSD } }],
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

  vndToUsd(vnd: number): string {
    return Math.max(0.01, Math.round((vnd / 25000) * 100) / 100).toFixed(2);
  }
}
