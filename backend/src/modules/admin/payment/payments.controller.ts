import {
  Body,
  Controller,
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
    return ['order_id', 'transaction_code'];
  }

  @Post()
  @ApiBody({ type: CreatePaymentDto })
  override async create(@Body() dto: CreatePaymentDto) {
    return await this.paymentsService.create(dto);
  }

  @Put(':id')
  @ApiBody({ type: UpdatePaymentDto })
  override async update(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentDto,
  ) {
    return await this.paymentsService.update(id, dto);
  }
}
