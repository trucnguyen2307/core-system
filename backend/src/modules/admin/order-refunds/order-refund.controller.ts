import { Body, Controller, Param, Patch, SetMetadata } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { OrderRefund } from './order-refund.entity';
import { CreateOrderReufundDto } from './dto/create-order-items.dto';
import { UpdateOrderRefundDto } from './dto/update-order-items.dto';
import { OrderRefundService } from './order-refund.service';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';

@ApiTags('Order Refund')
@ApiBearerAuth()
@SetMetadata('OrderRefund', 'ORDER_REFUND')
@Controller('/admin/order-refunds')
export class OrderRefundController extends BaseController<
  OrderRefund,
  CreateOrderReufundDto,
  UpdateOrderRefundDto,
  number
> {
  constructor(private readonly orderRefundService: OrderRefundService) {
    super(orderRefundService, 'Order Refund');
  }

  /**
   * Update the status of an order.
   */
  @Patch('update-status/:id')
  @ApiParam({ name: 'id', type: Number, description: 'Order ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: Object.values(OrderRefundStatus) },
      },
    },
  })
  async updateStatus(
    @Param('id') id: number,
    @Body('status') status: OrderRefundStatus,
  ) {
    return await this.orderRefundService.updateStatus(id, status);
  }
}
