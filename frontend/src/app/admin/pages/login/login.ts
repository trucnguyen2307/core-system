import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../../auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
})
export class AdminLogin {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  // UI States
  isSignup = false;
  loading = false;
  showPassword = false;
  error = '';

  // Form Data
  email = '';
  password = '';
  confirmPassword = '';

  // ================= UI METHODS =================

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleMode() {
    this.isSignup = !this.isSignup;
    this.error = '';
    this.clearForm();
  }

  clearForm() {
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
  }

  // ================= CORE LOGIC =================

  login() {
    if (!this.validateLogin()) return;

    this.loading = true;
    this.error = '';

    this.authService
      .login(
        '/admin/auth/login',
        {
          email: this.email,
          password: this.password,
        },
        '/admin/dashboard',
      )
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: () => {},
        error: (err) => {
          this.error = err?.error?.message || 'Sai email hoặc mật khẩu';

          if (this.error === 'Unauthorized access') {
            this.error = 'Bạn không có quyền truy cập';

            setTimeout(() => {
              this.router.navigate(['/admin/login-staff']);
            }, 2000);
          }
        },
      });
  }

  // ================= HELPERS =================
  private validateLogin(): boolean {
    if (!this.email || !this.password) {
      this.error = 'Vui lòng nhập đầy đủ email và mật khẩu';
      return false;
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(this.email)) {
      this.error = 'Email không đúng định dạng';
      return false;
    }

    if (this.password.length < 6) {
      this.error = 'Mật khẩu phải có ít nhất 6 ký tự';
      return false;
    }

    this.error = '';
    return true;
  }
}
