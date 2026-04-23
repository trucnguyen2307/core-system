import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactEntity } from './entities/contact.entity';
import { MailService } from '../mail/mail.service';
import { contactTemplate } from '../mail/templates/contact.template';
@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(ContactEntity)
    private readonly contactRepo: Repository<ContactEntity>,
     private readonly mailService: MailService,
  ) {}
async create(data: any) {
  console.log('📦 DATA:', data);

  if (!data) {
    throw new Error('Body bị undefined ❌');
  }

  const contact = this.contactRepo.create({
    fullname: data.fullname,
    email: data.email,
    phone: data.phone,
    subject: data.subject,
    message: data.message,
  });

  await this.contactRepo.save(contact);

  try {
  await this.mailService.sendMail({
    to: process.env.MAIL_FROM,
    subject: 'New Contact',
    replyTo: data.email,
    html: contactTemplate(data),
  });
  } catch (e) {
    console.log('Gửi mail lỗi nhưng vẫn lưu DB');
  }

  return {
    message: 'Gửi liên hệ thành công',
  };
}
}