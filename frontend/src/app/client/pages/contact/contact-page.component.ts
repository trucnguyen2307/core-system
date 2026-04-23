import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators
} from '@angular/forms';
import { ContactService, ContactPayload } from './contact.service';
import { AuthService } from '@/auth/auth.service';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact-page.component.html',
  styleUrls: ['./contact-page.component.scss']
})
export class ContactPageComponent implements OnInit {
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

  constructor(
    private contactService: ContactService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.autoFillUser();
  }

  autoFillUser() {
    const user = this.authService.currentUser();
    if (user) {
      this.contactForm.patchValue({
        fullname: user.fullName || user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
    }
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isSending = true;
    const payload: ContactPayload = this.contactForm.getRawValue() as ContactPayload;

    this.contactService.sendContact(payload).subscribe({
      next: (res) => {
        console.log('✅ Success:', res);
        this.submitted = true;
        this.isSending = false;
        this.contactForm.reset();
        this.autoFillUser();
        if (payload.subject) {
          this.contactForm.get('subject')?.setValue(payload.subject);
        }
      },
      error: (err) => {
        console.error('❌ Error:', err);
        this.isSending = false;
       alert(err.error?.message || 'An error occurred while sending the contact request!');
      }
    });
  }
}
