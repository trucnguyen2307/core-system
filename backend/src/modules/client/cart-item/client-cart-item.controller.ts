import { Body, Controller, Delete, Param, ParseUUIDPipe, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CartItemService } from 'src/modules/admin/cart_item/cart-item.service';
import { UpdateCartItemDto } from 'src/modules/admin/cart_item/dto/update-cart-item.dto';
import { CartItem } from 'src/modules/admin/cart_item/cart-item.entity';

@ApiTags('Client - Cart Items')
@Controller('/client/cart-item')
export class ClientCartItemController {
  constructor(private readonly cartItemService: CartItemService) {}

  @Put(':id')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Cập nhật số lượng item (client)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCartItemDto,
  ): Promise<CartItem> {
    return this.cartItemService.updateItem(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Xóa item khỏi giỏ hàng (client)' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; deleted: boolean }> {
    return this.cartItemService.removeItem(id);
  }
}
