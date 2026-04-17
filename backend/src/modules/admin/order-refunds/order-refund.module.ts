import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderRefund } from './order-refund.entity';
import { OrderRefundController } from './order-refund.controller';
import { OrderRefundService } from './order-refund.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrderRefund])],
  controllers: [OrderRefundController],
  providers: [OrderRefundService],
  exports: [OrderRefundService],
})
export class OrderRefundModule {}
