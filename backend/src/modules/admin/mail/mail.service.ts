import { Injectable, OnModuleInit } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { MailConfig } from 'src/config/mail.config';
import { getOtpTemplate } from './templates/otp.template';
import { getPasswordResetTemplate } from './templates/reset-password.template';
import { getOrderConfirmationTemplate } from './templates/order-confirmation.template';
import { getPaymentOtpTemplate } from './templates/payment-otp.template';

@Injectable()
export class MailService implements OnModuleInit {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    const mail = this.configService.get<MailConfig>('mail');

    this.transporter = nodemailer.createTransport({
      host: mail.host,
      port: mail.port,
      auth: {
        user: mail.user,
        pass: mail.pass,
      },
    });
  }

  onModuleInit() {
    this.transporter.verify((error, success) => {
      if (error) {
        console.error('SMTP connection failed:', error);
      } else {
        console.log('SMTP is ready to send emails');
      }
    });
  }

  async sendOtpEmail(to: string, otp: string) {
    const mail = this.configService.get<MailConfig>('mail');

    if (!to) {
      throw new Error('Recipient email is required');
    }

    const htmlContent = getOtpTemplate(otp);

    return this.transporter.sendMail({
      from: `"BoShop" <${mail.from}>`,
      to,
      subject: '[BoShop] Your Verification Code',
      html: htmlContent,
    });
  }

  async sendPasswordResetEmail(to: string, resetLink: string) {
    const mail = this.configService.get<MailConfig>('mail');
    return this.transporter.sendMail({
      from: `"BoShop" <${mail.from}>`,
      to,
      subject: '[BoShop] Password Reset Request',
      html: getPasswordResetTemplate(resetLink),
    });
  }

  async sendMail(options: {
    to: string;
    subject: string;
    html?: string;
    text?: string;
    replyTo?: string;
  }) {
    const mail = this.configService.get<MailConfig>('mail');

    return this.transporter.sendMail({
      from: `"BoShop" <${mail.from}>`,
      ...options,
    });
  }

  async sendPaymentOtpEmail(to: string, otp: string) {
    const mail = this.configService.get<MailConfig>('mail');
    return this.transporter.sendMail({
      from: `"BoShop" <${mail.from}>`,
      to,
      subject: '[BoShop] Mã xác nhận thanh toán',
      html: getPaymentOtpTemplate(otp),
    });
  }

  async sendOrderConfirmationEmail(to: string, order: Parameters<typeof getOrderConfirmationTemplate>[0]) {
    const mail = this.configService.get<MailConfig>('mail');
    return this.transporter.sendMail({
      from: `"BoShop" <${mail.from}>`,
      to,
      subject: `[BoShop] Đặt hàng thành công - Mã đơn ${order.order_code}`,
      html: getOrderConfirmationTemplate(order),
    });
  }
}