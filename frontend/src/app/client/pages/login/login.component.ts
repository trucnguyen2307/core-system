import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '@/auth/auth.service';
import { toast } from 'ngx-sonner';

type AuthMode = 'login' | 'signup' | 'otp' | 'forgot';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  public authService = inject(AuthService);

  mode: AuthMode = 'login';
  loading = false;
  forgotSent = false;

  email = '';
  password = '';
  confirmPassword = '';
  fullName = '';
  phone = '';
  address = '';
  showPassword = false;
  otp = '';
  pendingEmail = '';

  toggleMode() {
    if (this.mode === 'otp' || this.mode === 'forgot') {
      this.mode = 'login';
      return;
    }
    this.mode = this.mode === 'login' ? 'signup' : 'login';
  }

  /* ─── Register ─────────────────────────────────────────────────────────── */

  async signup() {
    if (!this.validateSignup()) return;
    this.loading = true;

    this.authService
      .register('/auth/register', {
        email: this.email,
        password: this.password,
        fullName: this.fullName,
        phone: this.phone,
        address: this.address,
      })
      .subscribe({
        next: () => {
          this.loading = false;
          this.pendingEmail = this.email;
          this.mode = 'otp';
          toast.success('Verification code has been sent to your email');
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loading = false;
          toast.error(err?.error?.message || 'Failed to register');
          this.cdr.detectChanges();
        },
      });
  }

  verifyOtp() {
    if (!this.otp) {
      toast.warning('Please enter the verification code');
      return;
    }
    this.loading = true;

    this.authService.verifyOtp(this.pendingEmail, this.otp).subscribe({
      next: () => {
        this.loading = false;
        this.mode = 'login';
        toast.success('Verification successful! Please log in.');
        this.otp = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        toast.error(err?.error?.message || 'Invalid OTP or expired');
        this.cdr.detectChanges();
      },
    });
  }

  resendOtp() {
    const targetEmail = this.pendingEmail || this.email;
    if (!targetEmail) {
      toast.error('Email is missing');
      return;
    }

    this.authService.resendOtp(targetEmail).subscribe({
      next: () => {
        toast.success('New verification code has been sent to your email');
      },
      error: (err) => {
        toast.error(err?.error?.message || 'Failed to resend OTP');
      },
    });
  }

  /* ─── Login ────────────────────────────────────────────────────────────── */

  login() {
    if (!this.validateLogin()) return;
    this.loading = true;

    this.authService
      .login('/auth/login', { email: this.email, password: this.password }, '/')
      .subscribe({
        next: () => {
          this.loading = false;
          toast.success('Logged in successfully');
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.loading = false;
          toast.error(err?.error?.message || 'Invalid email or password');
          this.cdr.detectChanges();
        },
      });
  }

  /* ─── Forgot Password ──────────────────────────────────────────────────── */

  forgotPassword() {
    if (!this.email) {
      toast.warning('Please enter your email address');
      return;
    }
    this.loading = true;

    this.authService.post('/forgot-password', { email: this.email }).subscribe({
      next: () => {
        this.loading = false;
        this.forgotSent = true;
        toast.success('Password reset link has been sent to your email');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        toast.error(err?.error?.message || 'Failed to send reset link');
        this.cdr.detectChanges();
      },
    });
  }

  /* ─── Validation ───────────────────────────────────────────────────────── */

  private validateLogin(): boolean {
    if (!this.email || !this.password) {
      toast.warning('Please fill in all required fields');
      return false;
    }
    if (!this.isValidEmail(this.email)) {
      toast.warning('Invalid email format');
      return false;
    }
    return true;
  }

  private validateSignup(): boolean {
    if (!this.fullName || !this.email || !this.password || !this.phone) {
      toast.warning('Please fill in all required fields');
      return false;
    }
    if (!this.isValidEmail(this.email)) {
      toast.warning('Invalid email format');
      return false;
    }
    if (!this.isValidPhone(this.phone)) {
      toast.warning('Invalid phone number format');
      return false;
    }
    if (!this.isStrongPassword(this.password)) {
      toast.warning('Password must be at least 6 characters long');
      return false;
    }
    if (this.password !== this.confirmPassword) {
      toast.warning('Confirm password does not match');
      return false;
    }
    return true;
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidPhone(phone: string): boolean {
    return /(84|0[3|5|7|8|9])+([0-9]{8})\b/.test(phone);
  }

  private isStrongPassword(password: string): boolean {
    return password.length >= 6;
  }
}
