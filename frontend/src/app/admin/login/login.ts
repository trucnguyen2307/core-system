import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class AdminLogin {
  // Dependency Injection using the modern 'inject' function
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  // UI States
  isSignup = false;
  loading = false;
  showPassword = false;
  error = '';

  // Form Data
  username = ''; // This maps to 'email' in your API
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
    this.username = '';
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
          email: this.username,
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
        error: (err) => {
          this.error = err?.error?.message || 'Invalid email or password';
        },
      });
  }

  signup() {
    if (!this.validateSignup()) return;

    this.loading = true;
    this.error = '';

    // Logic for registration (Add a register method to AuthService later)
    // For now, it stays similar to login structure
    console.log('Registering user...', this.username);
    this.loading = false;
  }

  // ================= HELPERS =================

  private validateLogin(): boolean {
    if (!this.username || !this.password) {
      this.error = 'Please enter both email and password';
      return false;
    }
    return true;
  }

  private validateSignup(): boolean {
    if (!this.username || !this.password || !this.confirmPassword) {
      this.error = 'Please fill in all fields';
      return false;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match';
      return false;
    }
    return true;
  }

  close() {
    this.router.navigate(['/']);
  }
}
