import { Controller, Get, Query, Param, ParseIntPipe } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { ClientProductsService } from './product.service';

@Controller('client/products')
export class ClientProductsController {
  constructor(private readonly clientProductsService: ClientProductsService) {}

  @Public()
  @Get()
  async findAll(@Query() query: any) {
    return this.clientProductsService.getClientProducts(query);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clientProductsService.findOne(id);
  }
}
