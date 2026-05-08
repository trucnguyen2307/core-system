import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Param,
  SetMetadata,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { PaymentsService } from './payments.service';
import { Payment } from './payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { Permissions } from 'src/common/decorators/permission.decorator';

@ApiTags('Payments')
@ApiBearerAuth()
@SetMetadata('entity', 'PAYMENT')
@Controller('/admin/payments')
export class PaymentsController extends BaseController<
  Payment,
  CreatePaymentDto,
  UpdatePaymentDto,
  string
> {
  constructor(private readonly paymentsService: PaymentsService) {
    super(paymentsService, 'Payment');
  }

  protected override getSearchFields(): (keyof Payment)[] {
    return ['transaction_code'];
  }

  protected override getFindAllOptions(): FindManyOptions<Payment> {
    return {
      relations: {
        payment_method: true,
        order: true,
      },
    };
  }

  protected override getFindOneOptions(id: string): FindOneOptions<Payment> {
    return {
      where: { id: id as any },
      relations: {
        payment_method: true,
        order: true,
      },
    };
  }

  @Permissions('LIST')
  @Get('stats')
  async getFinancialStats() {
    return this.paymentsService.getFinancialStats();
  }
}
