import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CartItemService } from 'src/modules/client/cart-item/cart-item.service';
import { ClientCartService } from 'src/modules/client/cart/cart.service';
import { UpdateCartItemDto } from 'src/modules/client/cart-item/dto/update-cart-item.dto';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';

@ApiTags('Client - Cart Items')
@Controller('/client/cart-item')
export class ClientCartItemController {
  constructor(
    private readonly cartItemService: CartItemService,
    private readonly clientCartService: ClientCartService,
  ) {}

  @Put(':id')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Cập nhật số lượng item (chỉ chủ cart được phép)' })
  async update(
    @CurrentUser() user: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCartItemDto,
  ): Promise<CartItem> {
    await this.verifyOwnership(user.id, id);
    return this.cartItemService.updateItem(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Xóa item khỏi giỏ hàng (chỉ chủ cart được phép)' })
  async remove(
    @CurrentUser() user: any,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; deleted: boolean }> {
    await this.verifyOwnership(user.id, id);
    return this.cartItemService.removeItem(id);
  }

  private async verifyOwnership(userId: string, cartItemId: string): Promise<void> {
    const item = await this.cartItemService.getItemById(cartItemId);
    if (!item) throw new NotFoundException('Cart item không tồn tại.');

    const cart = await this.clientCartService.getMyCart(userId).catch(() => null);
    if (!cart || cart.id !== item.cart_id) {
      throw new ForbiddenException('Bạn không có quyền thao tác trên item này.');
    }
  }
}
