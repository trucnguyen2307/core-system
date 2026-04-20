import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '@/auth/auth.service';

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
  private authService = inject(AuthService);

  isSignup = false;
  loading = false;
  showPassword = false;
  error = '';

  email = '';
  password = '';
  confirmPassword = '';
  fullName = '';
  phone = '';
  address = '';

  toggleMode() {
    this.isSignup = !this.isSignup;
    this.error = '';
    this.loading = false;
    this.clearForm();
  }

  clearForm() {
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.fullName = '';
    this.phone = '';
    this.address = '';
  }

  signup() {
    if (!this.validateSignup()) return;

    this.loading = true;
    this.error = '';

    this.authService.register('/register', {
      email: this.email,
      password: this.password,
      fullName: this.fullName,
      phone: this.phone,
      address: this.address
    }).subscribe({
      next: (res) => {
        this.loading = false;
        this.isSignup = false;
        this.error = 'Đăng ký thành công! Mời bạn đăng nhập.';
        this.clearForm();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Đăng ký thất bại';
        this.cdr.detectChanges();
      }
    });
  }

  login() {
    if (!this.validateLogin()) return;
    this.loading = true;
    this.error = '';

    this.authService.login('/login', { email: this.email, password: this.password }, '/')
      .subscribe({
        next: () => { this.loading = false;
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.loading = false;
          this.error = err?.error?.message || 'Sai email hoặc mật khẩu';
          this.cdr.detectChanges();
        }
      });
  }

  loginWithGoogle() { console.log('Google login'); }
  loginWithFacebook() { console.log('Facebook login'); }

  private validateLogin(): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!this.email || !emailPattern.test(this.email)) {
      this.error = 'Email không hợp lệ';
      return false;
    }
    if (!this.password || this.password.length < 6) {
      this.error = 'Mật khẩu phải từ 6 ký tự';
      return false;
    }
    return true;
  }

  private validateSignup(): boolean {
    if (!this.fullName || !this.address) {
      this.error = 'Vui lòng nhập đầy đủ Họ tên và Địa chỉ';
      return false;
    }
    const phonePattern = /^(0)[0-9]{9}$/;
    if (!phonePattern.test(this.phone)) {
      this.error = 'Số điện thoại phải có 10 số và bắt đầu bằng số 0';
      return false;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Mật khẩu xác nhận không khớp';
      return false;
    }
    return this.validateLogin();
  }
}
