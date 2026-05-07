import {
  Body,
  Controller,
  Param,
  Patch,
  Req,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';
import { FindOneOptions } from 'typeorm';
import { BaseController } from 'src/common/base/base.controller';
import { OrderRefund } from './order-refund.entity';
import { CreateOrderReufundDto } from './dto/create-order-items.dto';
import { UpdateOrderRefundDto } from './dto/update-order-items.dto';
import { OrderRefundService } from './order-refund.service';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

@ApiTags('Order Refund')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'ORDER_REFUND')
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

  protected getFindOneOptions(id: number): FindOneOptions<OrderRefund> {
    return {
      where: { id: id as any },
      relations: ['orderItem', 'orderItem.product', 'user'],
    };
  }

  /**
   * Update the status of a refund request.
   * - Uses Transaction via QueryRunner in Service
   * - Updates OrderRefund, OrderItem, and Product Stock
   */
  @Patch('update-status/:id')
  @ApiParam({ name: 'id', type: Number, description: 'Refund ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: Object.values(OrderRefundStatus) },
        staff_note: { type: 'string', description: 'Optional note from staff' },
      },
    },
  })
  async updateStatus(
    @Param('id') id: number,
    @Body() body: { status: OrderRefundStatus; staff_note?: string },
    @Req() req: any,
  ) {
    const staffInfo = {
      id: req.user?.id || '',
      code: req.user?.staff_code || 'ADMIN',
      note: body.staff_note,
    };

    return await this.orderRefundService.updateStatus(
      id,
      body.status,
      staffInfo,
    );
  }
}
