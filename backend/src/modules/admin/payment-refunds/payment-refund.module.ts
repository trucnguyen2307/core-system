import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentRefund } from './payment-refund.entity';
import { PaymentRefundService } from './payment-refund.service';
import { PaymentRefundsController } from './paymnet-refund.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentRefund])],
  providers: [PaymentRefundService],
  controllers: [PaymentRefundsController],
  exports: [PaymentRefundService],
})
export class PaymentRefundsModule {}
