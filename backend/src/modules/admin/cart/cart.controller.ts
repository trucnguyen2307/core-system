import { Controller } from '@nestjs/common';
import { UpdateCartDto } from './dto/update-cart.dto';
import { Cart } from './cart.entity';
import { BaseController } from 'src/common/base/base.controller';

@Controller('/admin/cart')
export class CartController extends BaseController<
  Cart,
  any,
  UpdateCartDto,
  string
> {}
