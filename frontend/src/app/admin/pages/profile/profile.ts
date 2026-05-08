import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import Swal from 'sweetalert2';
import { AuthService } from '@/auth/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './profile.html',
})
export class ProfileComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  userType = signal<string | null>(null);

  private readonly formModelDefaults = {
    name: '',
    email: '',
    role_name: '',
    avatar: null as File | string | null,
    currentPassword: '',
    password: '',
    confirmPassword: '',
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => {
    const isAdmin = this.userType() === 'admin';

    return [
      {
        key: 'avatar',
        label: 'Profile Photo',
        type: 'image',
      },
      {
        key: 'name',
        label: 'Full Name',
        type: 'text',
        required: true,
      },
      {
        key: 'email',
        label: 'Email Address',
        type: 'email',
        required: true,
      },
      {
        key: 'role_name',
        label: 'System Role',
        type: 'text',
        disabled: true,
      },
      {
        key: 'currentPassword',
        label: 'Current Password',
        type: 'password',
        showPasswordToggle: true,
        required: !!this.form.get('password')?.value,
        placeholder: 'Enter current password to verify identity',
      },
      {
        key: 'password',
        label: 'New Password',
        type: 'password',
        showPasswordToggle: true,
        hint: 'Leave blank to keep current password',
      },
      {
        key: 'confirmPassword',
        label: 'Confirm New Password',
        type: 'password',
        showPasswordToggle: true,
        required: !!this.form.get('password')?.value,
      },
    ];
  });

  form = this.fb.group({
    avatar: [null as File | string | null],
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    role_name: [{ value: '', disabled: true }],
    currentPassword: [''],
    password: ['', [Validators.minLength(6)]],
    confirmPassword: [''],
  });

  constructor() {
    this.loadMe();
  }

  private loadMe() {
    this.loading.set(true);
    this.authService.getMe('/admin/auth/me').subscribe({
      next: (res) => {
        const data = res?.user || res;

        this.form.patchValue({
          avatar: data.avatar ?? null,
          name: data.name ?? '',
          email: data.email ?? '',
          role_name: data.role?.name ?? 'Member',
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire('Error', 'Could not load profile data', 'error');
      },
    });
  }

  onSubmit(payload: any) {
    if (payload.password && payload.password !== payload.confirmPassword) {
      Swal.fire('Error', 'Confirm password does not match', 'error');
      return;
    }

    this.loading.set(true);
    const finalPayload = { ...payload };

    if (!finalPayload.password || finalPayload.password.trim() === '') {
      delete finalPayload.password;
      delete finalPayload.confirmPassword;
      delete finalPayload.currentPassword;
    }

    delete finalPayload.role_name;
    delete finalPayload.email;

    this.authService.updateAdminProfile(finalPayload).subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Your profile has been updated', 'success');
        this.form.patchValue({
          currentPassword: '',
          password: '',
          confirmPassword: '',
        });
      },
      error: (err) => {
        this.loading.set(false);
        const errorMsg = err.error?.message || '';
        if (errorMsg.toLowerCase().includes('current password')) {
          Swal.fire('Error', 'Current password is incorrect', 'error');
        } else {
          Swal.fire('Error', errorMsg || 'Update failed', 'error');
        }
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/dashboard']);
  }
}
