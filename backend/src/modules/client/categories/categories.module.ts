import { Module } from '@nestjs/common';
import { ClientCategoriesController } from './categories.controller';
import { CategoriesModule } from 'src/modules/admin/categories/categories.module';

@Module({
  imports: [CategoriesModule],
  controllers: [ClientCategoriesController],
})
export class ClientCategoriesModule {}
