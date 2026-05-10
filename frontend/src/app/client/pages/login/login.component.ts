import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@/auth/auth.service';
import { toast } from 'ngx-sonner';

type AuthMode = 'login' | 'signup' | 'otp' | 'forgot' | 'reset';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  mode: AuthMode = 'login';
  loading = false;
  showPassword = false;
  forgotSent = false;

  email = '';
  password = '';
  confirmPassword = '';
  fullName = '';
  phone = '';
  address = '';
  otp = '';
  pendingEmail = '';
  resetToken = '';

  constructor() {
    if (this.authService.currentUser()) {
      this.router.navigate(['/']);
    }
  }

  ngOnInit(): void {
    this.handleInboundReset();
  }

  private handleInboundReset(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    const email = this.route.snapshot.queryParamMap.get('email');
    if (token && email) {
      this.resetToken = token;
      this.email = email;
      this.mode = 'reset';
      this.cdr.detectChanges();
    }
  }

  login(): void {
    if (!this.validateLogin()) return;
    // console.log('EMAIL:', this.email);
    // console.log('PASSWORD:', this.password);
    this.loading = true;
    this.authService
      .login('/auth/login', { email: this.email, password: this.password }, '/')
      .subscribe({
        next: () => {
          this.loading = false;
          toast.success('Login successful');
        },
        error: (err) => {
          this.loading = false;
          toast.error(err?.error?.message || 'Invalid email or password');
          this.cdr.detectChanges();
        },
      });
  }

  signup(): void {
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
          toast.success('OTP code sent to your email');
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loading = false;
          toast.error(err?.error?.message || 'Registration failed');
          this.cdr.detectChanges();
        },
      });
  }

  verifyOtp(): void {
    if (!this.otp) {
      toast.warning('Please enter OTP');
      return;
    }
    this.loading = true;
    this.authService.verifyOtp(this.pendingEmail || this.email, this.otp).subscribe({
      next: () => {
        this.loading = false;
        this.mode = 'login';
        this.otp = '';
        this.resetFormData();
        toast.success('Account activated!');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        toast.error(err?.error?.message || 'Invalid OTP');
        this.cdr.detectChanges();
      },
    });
  }

  resendOtp(): void {
    this.authService.resendOtp(this.pendingEmail || this.email).subscribe({
      next: () => toast.success('New OTP sent'),
      error: (err) => toast.error(err?.error?.message || 'Failed to resend'),
    });
  }

  forgotPassword(): void {
    if (!this.isValidEmail(this.email)) {
      toast.warning('Invalid email format');
      return;
    }
    this.loading = true;
    this.authService.post('/forgot-password', { email: this.email }).subscribe({
      next: () => {
        this.loading = false;
        this.forgotSent = true;
        toast.success('Reset link sent to your email');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        toast.error(err?.error?.message || 'Email not found');
        this.cdr.detectChanges();
      },
    });
  }

  resetPassword(): void {
    if (this.password.length < 6) {
      toast.warning('Password must be at least 6 characters');
      return;
    }
    if (this.password !== this.confirmPassword) {
      toast.warning('Passwords do not match');
      return;
    }

    this.loading = true;
    this.authService
      .resetPassword({ token: this.resetToken, email: this.email, password: this.password })
      .subscribe({
        next: () => {
          this.loading = false;
          this.mode = 'login';
          toast.success('Password updated successfully');
          this.router.navigate(['/login'], { queryParams: {} });
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loading = false;
          toast.error(err?.error?.message || 'Reset link expired');
          this.cdr.detectChanges();
        },
      });
  }

  toggleMode(): void {
    this.mode = this.mode === 'login' ? 'signup' : 'login';
    this.resetFormData();
    this.cdr.detectChanges();
  }

  private resetFormData(): void {
    this.password = '';
    this.confirmPassword = '';
    this.fullName = '';
    this.phone = '';
    this.address = '';
    this.otp = '';
  }

  private validateLogin(): boolean {
    if (!this.email || !this.password) {
      toast.warning('Please fill in all required fields');
      return false;
    }
    return this.isValidEmail(this.email);
  }

  private validateSignup(): boolean {
    if (!this.fullName || !this.email || !this.password || !this.phone) {
      toast.warning('All fields are required');
      return false;
    }
    if (!this.isValidEmail(this.email)) {
      toast.warning('Invalid email format');
      return false;
    }
    if (!this.isValidPhone(this.phone)) {
      toast.warning('Invalid Vietnamese phone number');
      return false;
    }
    if (this.password.length < 6) {
      toast.warning('Password must be at least 6 characters');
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
}
