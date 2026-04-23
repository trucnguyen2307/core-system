import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '@/auth/auth.service';

type AuthMode = 'login' | 'signup' | 'otp'| 'forgot'|'reset-password';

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
  error = '';
isForgotPasswordFlow = false;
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
    this.error = '';
    if (this.mode === 'otp' || this.mode === 'forgot' || this.mode === 'reset-password') {
      this.mode = 'login';
      return;
    }
    this.mode = this.mode === 'login' ? 'signup' : 'login';
  }

  /* ================= REGISTER ================= */
signup() {
  if (!this.validateSignup()) return;
  this.loading = true;
  this.error = '';

  this.authService.register('/auth/register', {
    email: this.email,
    password: this.password,
    fullName: this.fullName,
    phone: this.phone,
    address: this.address
  }).subscribe({
    next: (res) => {
      setTimeout(() => {
        this.loading = false;
        this.pendingEmail = this.email;
        this.mode = 'otp';
        this.error = 'The verification code has been sent to your email!';

        this.cdr.detectChanges();
        this.cdr.markForCheck();
      }, 0);
    },
    error: (err) => {
      this.loading = false;
      this.error = err?.error?.message || 'Failed to register';
      this.cdr.detectChanges();
    }
  });
}verifyOtp() {
  if (!this.otp) {
    this.error = 'Please enter the code';
    return;
  }
  this.loading = true;
  this.error = '';

  this.authService.verifyOtp(this.pendingEmail, this.otp).subscribe({
    next: (res) => {
      setTimeout(() => {
        this.loading = false;

        if (this.isForgotPasswordFlow) {
          this.mode = 'reset-password';
          this.error = 'OTP verified! Please set your new password.';

        } else {
          this.mode = 'login';
          this.error = 'Verification successful! Please log in.';
          this.otp = '';
        }

        this.cdr.detectChanges();
        this.cdr.markForCheck();
      }, 0);
    },
    error: (err) => {
      this.loading = false;
      this.error = err?.error?.message || 'Invalid OTP or expired';
      this.cdr.detectChanges();
    }
  });
}
resendOtp() {
  // Thêm check này để an toàn hơn
  if (!this.pendingEmail && !this.email) {
    this.error = 'Email is missing';
    return;
  }

  const targetEmail = this.pendingEmail || this.email;

  this.authService.resendOtp(targetEmail).subscribe({
    next: () => {
      this.error = 'The verification code has been sent to your email!';
    },
    error: (err) => {
      this.error = err?.error?.message || 'Failed to resend OTP';
    }
  });
}
  /* ================= LOGIN ================= */
  login() {
    if (!this.validateLogin()) return;
    this.loading = true;
    this.error = '';

    this.authService.login('/auth/login', {
      email: this.email,
      password: this.password
    }, '/').subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Invalid email or password';
        this.cdr.detectChanges();
      }
    });
  }

 private validateLogin(): boolean {
  if (!this.email || !this.password) {
    this.error = 'Please fill in all required fields';
    return false;
  }
  if (!this.isValidEmail(this.email)) {
    this.error = 'Invalid email format';
    return false;
  }
  return true;
}

private validateSignup(): boolean {
  if (!this.fullName || !this.email || !this.password || !this.phone) {
    this.error = 'Please fill in all required fields';
    return false;
  }

  if (!this.isValidEmail(this.email)) {
    this.error = 'Invalid email format';
    return false;
  }

  if (!this.isValidPhone(this.phone)) {
    this.error = 'Invalid phone number format';
    return false;
  }

  if (!this.isStrongPassword(this.password)) {
    this.error = 'Password must be at least 6 characters long';
    return false;
  }
  if (this.password !== this.confirmPassword) {
    this.error = 'Confirm password does not match';
    return false;
  }

  return true;
}
forgotPassword() {
  if (!this.email) {
    this.error = 'Please enter your email address';
    return;
  }
  this.loading = true;
  this.authService.post('/forgot-password', { email: this.email }).subscribe({
    next: (res) => {
      this.loading = false;
      this.pendingEmail = this.email;
      this.isForgotPasswordFlow = true;
      this.mode = 'otp';
      this.error = res.message;
      this.cdr.detectChanges();
    },
    error: (err) => {
      this.loading = false;
      this.error = err?.error?.message || 'Failed to send reset code';
      this.cdr.detectChanges();
    }
  });
}
resetPassword() {
  if (!this.password) {
    this.error = 'Please enter a new password';
    return;
  }

  if (!this.isStrongPassword(this.password)) {
    this.error = 'New password must be at least 6 characters long';
    return;
  }

  if (this.password !== this.confirmPassword) {
    this.error = 'Passwords do not match';
    return;
  }

  this.loading = true;
  this.authService.post('/reset-password', {
    email: this.pendingEmail,
    otp: this.otp,
    password: this.password
  }).subscribe({
    next: (res) => {
      this.loading = false;
      this.mode = 'login';
      this.error = 'Password updated! Please log in with your new password.';
      this.isForgotPasswordFlow = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      this.loading = false;
      this.error = err?.error?.message || 'Failed to reset password';
      this.cdr.detectChanges();
    }
  });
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

