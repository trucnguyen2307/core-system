import { Module } from '@nestjs/common';
import { ClientProductsController } from './product.controller';
import { ProductsService } from 'src/modules/admin/products/products.service';
import { ProductsModule } from 'src/modules/admin/products/products.module';

@Module({
  // Import Admin module vào để xài ké cái ProductsService
  imports: [ProductsModule],
  controllers: [ClientProductsController],
})
export class ClientProductsModule {}
