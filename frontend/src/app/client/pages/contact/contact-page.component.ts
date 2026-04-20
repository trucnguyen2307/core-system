import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators
} from '@angular/forms';
import { ContactService, ContactPayload } from './contact.service';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact-page.component.html',
  styleUrls: ['./contact-page.component.scss']
})
export class ContactPageComponent {
  submitted = false;
  isSending = false;

  contactForm = new FormGroup({
    fullname: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [
      Validators.required,
      Validators.pattern('^[0-9]*$')
    ]),
    subject: new FormControl(''),
    message: new FormControl('', [
      Validators.required,
      Validators.minLength(10)
    ])
  });

  constructor(private contactService: ContactService) {}

  onSubmit() {

     alert('SUBMIT OK'); 
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      console.log('❌ Form invalid');
      return;
    }

    this.isSending = true;

    const payload: ContactPayload = this.contactForm.getRawValue() as ContactPayload;
    console.log('📦 Form data:', payload);

    this.contactService.sendContact(payload).subscribe({
  next: (res) => {
    console.log('✅ Success:', res);
    this.submitted = true;
    this.isSending = false;

    const currentSubject = this.contactForm.get('subject')?.value;

    this.contactForm.reset({
      subject: currentSubject
    });
  },
  error: (err) => {
    console.error('❌ Error:', err);
    this.isSending = false;
  }
});
  }
}
