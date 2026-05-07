import {
  Controller,
  UseGuards,
  Post,
  Body,
  Req,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { Request } from 'express';
import { OrderRefundService } from './order-refund.service';
import { CreateOrderRefundDto } from './dto/CreateOrderRefundDto';
import { CreateBulkOrderRefundDto } from './dto/CreateBulkOrderRefundDto';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';

@ApiTags('Client Order Refund')
@ApiBearerAuth()
@UseGuards(JwtUserAuthGuard)
@Controller('/create-order-refunds')
export class OrderRefundController {
  constructor(
    private readonly orderRefundService: OrderRefundService,
    private readonly uploadImageService: UploadImageService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create refund request' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('evidence_image', { storage: memoryStorage() }))
  async createRefund(
    @Body() dto: CreateOrderRefundDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).id;

    if (file) {
      dto.evidence_image = await this.uploadImageService.upload(file, 'refunds');
    }

    return await this.orderRefundService.createRefund(dto, userId);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Create refund for all items in an order' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('evidence_image', { storage: memoryStorage() }))
  async createBulkRefund(
    @Body() dto: CreateBulkOrderRefundDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).id;

    if (file) {
      dto.evidence_image = await this.uploadImageService.upload(file, 'refunds');
    }

    return await this.orderRefundService.createBulkRefund(dto, userId);
  }
}
