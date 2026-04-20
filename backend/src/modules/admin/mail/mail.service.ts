import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { mailConfig } from './mail.config';

@Injectable()
export class MailService {
  private transporter;

  constructor() {
  this.transporter = nodemailer.createTransport(mailConfig);

  this.transporter.verify()
    .then(() => console.log('SMTP READY'))
    .catch((err) => console.error(' SMTP ERROR', err));
}
  async sendMail(options: {
    to: string;
    subject: string;
    html?: string;
    text?: string;
    replyTo?: string;
  }) {
    return this.transporter.sendMail({
      from: `"App" <${process.env.MAIL_FROM}>`,
      ...options,
    });
  }
}