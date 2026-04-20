import { Module } from '@nestjs/common';
import { ClientProductsController } from './product.controller';
import { ClientProductsService } from './product.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/modules/admin/products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
  controllers: [ClientProductsController],
  providers: [ClientProductsService],
})
export class ClientProductsModule {}
