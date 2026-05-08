import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Param,
  Res,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiBearerAuth, ApiBody, ApiOperation } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { PaymentsService } from './payments.service';
import { Payment } from './payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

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

  @Post('export')
  @Permissions('EXPORT')
  @UseGuards(JwtAdminAuthGuard, PermissionGuard)
  @ApiOperation({ summary: 'Export financial report to Excel' })
  @ApiBody({
    schema: {
      properties: { sections: { type: 'array', items: { type: 'string' } } },
    },
  })
  async exportReport(
    @Body() body: { sections: string[] },
    @Res() res: Response,
  ) {
    const buffer = await this.paymentsService.exportFinancialReport(
      body.sections ?? [],
    );
    const date = new Date().toISOString().split('T')[0];
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="financial-report-${date}.xlsx"`,
    });
    res.send(buffer);
  }
}
