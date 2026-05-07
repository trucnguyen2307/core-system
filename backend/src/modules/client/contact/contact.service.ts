import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactEntity } from './entities/contact.entity';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(ContactEntity)
    private readonly contactRepo: Repository<ContactEntity>,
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

  return await this.contactRepo.save(contact);
}
}