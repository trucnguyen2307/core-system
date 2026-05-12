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

  isSignup = false;
  loading = false;
  showPassword = false;
  error = '';

  email = '';
  password = '';
  confirmPassword = '';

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
          this.error = err?.error?.message || 'Invalid email or password';

          if (this.error === 'Unauthorized access') {
            this.error = 'You do not have permission to access this area';
          }
        },
      });
  }

  private validateLogin(): boolean {
    if (!this.email || !this.password) {
      this.error = 'Please enter both email and password';
      return false;
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(this.email)) {
      this.error = 'Invalid email format';
      return false;
    }

    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters long';
      return false;
    }

    this.error = '';
    return true;
  }
}
