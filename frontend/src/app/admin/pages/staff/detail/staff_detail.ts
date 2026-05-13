import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { AccountStatus } from '../model/staff.model';
import { StaffService } from '../service/staff.service';
import { RolesService } from '@admin/pages/roles/service/roles.service';
import { Role } from '@admin/pages/roles/model/role.model';
import Swal from 'sweetalert2';
import { AccountType } from '../model/staff.dto';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-staff-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './staff_detail.html',
})
export class StaffDetail {
  private fb = inject(FormBuilder);
  private staffService = inject(StaffService);
  private rolesService = inject(RolesService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  roles = signal<Role[]>([]);
  isEdit = signal(false);
  staffId = signal<string | null>(null);

  private readonly formModelDefaults = {
    staffCode: '',
    name: '',
    email: '',
    type: AccountType.STAFF,
    password: '',
    confirmPassword: '',
    currentPassword: '',
    role_id: null as number | null,
    status: AccountStatus.ACTIVE as AccountStatus,
  };

  private get currentUserType(): string | null {
    return this.authService.currentUser()?.type?.toLowerCase() ?? null;
  }

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => {
    const isAdmin = this.currentUserType === 'admin';

    return [
      {
        key: 'staffCode',
        label: 'Staff Code',
        type: 'text',
        required: true,
      },
      {
        key: 'name',
        label: 'Full Name',
        type: 'text',
        required: true,
        placeholder: 'e.g. John Doe',
      },
      {
        key: 'email',
        label: 'Email Address',
        type: 'email',
        required: true,
        placeholder: 'email@company.com',
      },
      {
        key: 'type',
        label: 'Account Type',
        type: 'select',
        hidden: !isAdmin,
        options: [
          { label: 'Staff', value: AccountType.STAFF },
          { label: 'Shipper', value: AccountType.SHIPPER },
        ],
      },
      {
        key: 'currentPassword',
        label: 'Current Password',
        type: 'password',
        showPasswordToggle: true,
        required: this.isEdit() && !!this.form.get('password')?.value && !isAdmin,
        hidden: !this.isEdit() || isAdmin,
        placeholder: 'Enter current password to verify',
      },
      {
        key: 'password',
        label: this.isEdit() ? 'New Password' : 'Password',
        type: 'password',
        showPasswordToggle: true,
        required: !this.isEdit(),
        hint: this.isEdit() ? 'Leave blank to keep current' : 'Min 6 characters',
      },
      {
        key: 'confirmPassword',
        label: 'Confirm Password',
        type: 'password',
        showPasswordToggle: true,
        required: !this.isEdit() || (this.isEdit() && !!this.form.get('password')?.value),
        hint: this.isEdit() ? 'Re-type new password' : 'Min 6 characters',
      },
      {
        key: 'role_id',
        label: 'System Role',
        type: 'select',
        required: true,
        hidden: !isAdmin,
        options: [...this.roles().map((r) => ({ label: r.name, value: r.id }))],
      },
      {
        key: 'status',
        label: 'Account Status',
        type: 'select',
        options: [
          { label: 'Active', value: AccountStatus.ACTIVE },
          { label: 'Pending', value: AccountStatus.PENDING },
          { label: 'Blocked', value: AccountStatus.BLOCKED },
        ],
      },
    ];
  });

  form = this.fb.group({
    staffCode: ['', [Validators.required]],
    avatar: [''],
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    type: [AccountType.STAFF],
    password: ['', [Validators.minLength(6)]],
    confirmPassword: [''],
    currentPassword: [''],
    role_id: [null as number | null, [Validators.required]],
    status: [AccountStatus.ACTIVE],
  });

  constructor() {
    this.rolesService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.roles.set(res.data),
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit.set(true);
      this.staffId.set(id);
      this.loadStaffData(id);
    }
  }

  private loadStaffData(id: string) {
    this.staffService.getById(id).subscribe({
      next: (staff) => {
        this.form.patchValue({
          staffCode: staff.staffCode,
          name: staff.name ?? '',
          email: staff.email ?? '',
          type: (staff.type as AccountType) ?? AccountType.STAFF,
          role_id: staff.role?.id ?? (staff as any).role_id ?? null,
          status: staff.status ?? AccountStatus.ACTIVE,
        });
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

    if (this.isEdit()) {
      if (!finalPayload.password || finalPayload.password.trim() === '') {
        delete finalPayload.password;
        delete finalPayload.confirmPassword;
        delete finalPayload.currentPassword;
      } else if (this.currentUserType === 'admin') {
        delete finalPayload.currentPassword;
      }
    }

    const request$ = this.isEdit()
      ? this.staffService.edit(this.staffId()!, finalPayload)
      : this.staffService.add(finalPayload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Data has been saved successfully', 'success');
        this.router.navigate(['/admin/staffs']);
      },
      error: (err) => {
        this.loading.set(false);
        const errorMsg = err.error?.message || '';

        if (errorMsg.toLowerCase().includes('current password')) {
          Swal.fire('Error', 'Current password is incorrect', 'error');
          this.form.get('currentPassword')?.setValue('');
        } else {
          Swal.fire('Error', errorMsg || 'Please check the information again', 'error');
        }
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/staffs']);
  }
}
