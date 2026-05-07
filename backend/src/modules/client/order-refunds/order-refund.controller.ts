import { Controller, UseGuards, Post, Body, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { OrderRefundService } from './order-refund.service';
import { CreateOrderRefundDto } from './dto/CreateOrderRefundDto';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';

@ApiTags('Client Order Refund')
@ApiBearerAuth()
@UseGuards(JwtUserAuthGuard)
@Controller('/create-order-refunds')
export class OrderRefundController {
  constructor(private readonly orderRefundService: OrderRefundService) {}

  /**
   * Create a refund request for an order item
   */
  @Post()
  @ApiOperation({ summary: 'Create refund request' })
  async createRefund(@Body() dto: CreateOrderRefundDto, @Req() req: Request) {
    const userId = (req.user as any).id;

    return await this.orderRefundService.createRefund(dto, userId);
  }
}
