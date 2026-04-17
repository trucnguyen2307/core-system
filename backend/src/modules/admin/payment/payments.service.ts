import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { Repository } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import axios from 'axios';
import * as crypto from 'crypto';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
import { PaymentMethod } from 'src/common/enums/payment-method.enum';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly repo: Repository<Payment>,
  ) {}

  // CREATE
  async create(dto: CreatePaymentDto) {
    const payment = this.repo.create(dto);
    return this.repo.save(payment);
  }

  // READ ALL
  async findAll(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;

    const qb = this.repo.createQueryBuilder('payment');

    if (query.payment_method) {
      qb.andWhere('payment.payment_method = :method', {
        method: query.payment_method,
      });
    }

    if (query.status) {
      qb.andWhere('payment.status = :status', {
        status: query.status,
      });
    }

    if (query.search) {
      qb.andWhere(
        '(payment.order_id LIKE :search OR payment.transaction_code LIKE :search)',
        {
          search: `%${query.search}%`,
        },
      );
    }

    qb.orderBy('payment.createdAt', 'DESC');

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
      },
    };
  }

  // READ ONE
  async findOne(id: number) {
    const payment = await this.repo.findOne({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  // UPDATE
  async update(id: number, dto: UpdatePaymentDto) {
    const payment = await this.findOne(id);
    Object.assign(payment, dto);
    return this.repo.save(payment);
  }

  // DELETE
  async remove(id: number) {
    const payment = await this.findOne(id);
    return this.repo.remove(payment);
  }
  //===========================================Tạo momo payment===========================================
  async createMomoPayment(dto: CreatePaymentDto) {
    if (dto.payment_method !== PaymentMethod.MOMO) {
      throw new Error('Invalid payment method');
    }

    const payment = await this.repo.save({
      ...dto,
      status: PaymentStatus.PENDING,
    });

    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const accessKey = process.env.MOMO_ACCESS_KEY;
    const secretKey = process.env.MOMO_SECRET_KEY;

    const redirectUrl = process.env.MOMO_REDIRECT_URL;
    const ipnUrl = process.env.MOMO_IPN_URL;

    const requestId = `${partnerCode}_${Date.now()}`;
    const orderId = `${payment.id}`;
    const orderInfo = `Thanh toán đơn hàng ${payment.order_id}`;
    const amount = Math.round(dto.amount).toString();

    const rawSignature =
      `accessKey=${accessKey}` +
      `&amount=${amount}` +
      `&extraData=` +
      `&ipnUrl=${ipnUrl}` +
      `&orderId=${orderId}` +
      `&orderInfo=${orderInfo}` +
      `&partnerCode=${partnerCode}` +
      `&redirectUrl=${redirectUrl}` +
      `&requestId=${requestId}` +
      `&requestType=captureWallet`;

    const signature = crypto
      .createHmac('sha256', secretKey)
      .update(rawSignature)
      .digest('hex');

    try {
      const response = await axios.post(
        'https://test-payment.momo.vn/v2/gateway/api/create',
        {
          partnerCode,
          accessKey,
          requestId,
          amount,
          orderId,
          orderInfo,
          redirectUrl,
          ipnUrl,
          requestType: 'captureWallet',
          signature,
          lang: 'vi',
        },
      );

      return {
        payUrl: response.data.payUrl,
      };
    } catch (error) {
      console.error(error.response?.data || error.message);
      throw new Error('MoMo payment failed');
    }
  }
  async handleMomoIpn(body: any) {
    const { orderId, resultCode, transId } = body;

    const payment = await this.repo.findOne({ where: { id: Number(orderId) } });
    if (!payment) throw new NotFoundException('Payment not found');

    payment.status =
      resultCode === 0 ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;
    payment.transaction_code = transId?.toString();

    return this.repo.save(payment);
  }

  async handleMomoRedirect(query: any) {
    return query;
  }
}
