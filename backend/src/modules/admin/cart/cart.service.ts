import { Injectable } from '@nestjs/common';
import { BaseService } from 'src/common/base/base.service';
import { Cart } from './cart.entity';
@Injectable()
export class CartService extends BaseService<Cart, string> {}
