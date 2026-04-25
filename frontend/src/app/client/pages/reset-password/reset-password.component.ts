import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '@/auth/auth.service';
import { toast } from 'ngx-sonner';
import { interval, Subscription } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
})
export class ResetPasswordComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);

  token = '';
  email = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  loading = false;
  error = '';
  success = false;
  invalidLink = false;

  countdown = 3;
  private timerSubscription?: Subscription;

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.email = this.route.snapshot.queryParamMap.get('email') || '';

    if (!this.token || !this.email) {
      this.invalidLink = true;
      toast.error('Invalid reset link.');
    }
  }

  ngOnDestroy() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }

  submit() {
    if (!this.password) {
      toast.warning('Please enter a new password');
      return;
    }
    if (this.password.length < 6) {
      toast.warning('Password must be at least 6 characters');
      return;
    }
    if (this.password !== this.confirmPassword) {
      toast.warning('Passwords do not match');
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService
      .resetPassword({
        token: this.token,
        email: this.email,
        password: this.password,
      })
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this.success = true;
          toast.success(res.message || 'Password reset successfully');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.loading = false;
          const msg = err?.error?.message || 'Something went wrong. Please try again.';
          toast.error(msg);
        },
      });
  }
}
