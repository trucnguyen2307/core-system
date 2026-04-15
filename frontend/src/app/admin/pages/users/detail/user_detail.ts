import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import Swal from 'sweetalert2';
import { UserService } from '../service/user.service';
import { AccountStatus } from '../model/user.model';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './user_detail.html',
})
export class UserDetail {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  userId = signal<string | null>(null);

  private readonly formModelDefaults = {
    avatar: '',
    fullName: '',
    email: '',
    phone: '',
    address: '',
    status: AccountStatus.ACTIVE as AccountStatus,
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'status',
      label: 'Account Status',
      type: 'select',
      options: [
        { label: 'Active', value: AccountStatus.ACTIVE },
        { label: 'Block', value: AccountStatus.BLOCKED },
        { label: 'Pending', value: AccountStatus.PENDING },
      ],
    },
    {
      key: 'avatar',
      label: 'User Avatar',
      type: 'image',
      required: false,
    },
    {
      key: 'fullName',
      label: 'Full Name',
      type: 'text',
      required: true,
      placeholder: 'e.g. Nguyen Van A',
    },
    {
      key: 'email',
      label: 'Email Address',
      type: 'email',
      required: true,
      placeholder: 'example@domain.com',
    },
    {
      key: 'phone',
      label: 'Phone Number',
      type: 'text',
      placeholder: '090xxxxxxx',
    },
    {
      key: 'address',
      label: 'Address',
      type: 'textarea',
      placeholder: 'Enter full address',
    },
  ]);

  form = this.fb.group({
    avatar: [''],
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    address: [''],
    status: [AccountStatus.ACTIVE],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit.set(true);
      this.userId.set(id);
      this.loadUserData(id);
    }
  }

  private loadUserData(id: string) {
    this.userService.getById(id).subscribe({
      next: (user) => {
        this.form.patchValue({
          avatar: user.avatar ?? '',
          fullName: user.fullName ?? '',
          email: user.email ?? '',
          phone: user.phone ?? '',
          address: user.address ?? '',
          status: user.status ?? AccountStatus.ACTIVE,
        });
      },
    });
  }

  onSubmit(payload: any) {
    this.loading.set(true);

    const finalPayload: any = { ...payload };

    Object.keys(finalPayload).forEach((key) => {
      const value = finalPayload[key];
      if (value === null || value === undefined || value === '') {
        delete finalPayload[key];
      }
    });

    const request$ = this.isEdit()
      ? this.userService.edit(this.userId()!, finalPayload)
      : this.userService.add(finalPayload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);

        Swal.fire({
          title: 'Success',
          text: this.isEdit() ? 'User profile has been updated' : 'User has been created',
          icon: 'success',
          confirmButtonColor: '#000',
        });

        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        this.loading.set(false);
        console.error('Submit Error:', err);

        Swal.fire({
          title: 'Error',
          text: err.error?.message || 'Something went wrong, please try again',
          icon: 'error',
          confirmButtonColor: '#000',
        });
      },
    });
  }
  onCancel() {
    this.router.navigate(['/admin/users']);
  }
}
