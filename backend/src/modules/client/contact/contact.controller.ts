import { Controller, Post, Body } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { CreateContactDto } from './dto/create-contact.dto';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Client Contact')
@Controller('client/contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Gửi liên hệ' })
  @ApiBody({ type: CreateContactDto }) // 🔥 QUAN TRỌNG
  create(@Body() body: CreateContactDto) {
    console.log('📥 BODY:', body);
    return this.contactService.create(body);
  }
}