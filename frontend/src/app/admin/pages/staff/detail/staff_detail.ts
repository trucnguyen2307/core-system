import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { AccountStatus } from '../model/staff.model';
import { CreateStaffPayload, UpdateStaffPayload } from '../model/staff.dto';
import { StaffService } from '../service/staff.service';
import { RolesService } from '@admin/pages/roles/service/roles.service';
import { Role } from '@admin/pages/roles/model/role.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-staff-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, GenericFormComponent],
  templateUrl: './staff_detail.html',
})
export class StaffDetail {
  private fb = inject(FormBuilder);
  private staffService = inject(StaffService);
  private rolesService = inject(RolesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  roles = signal<Role[]>([]);
  isEdit = signal(false);
  staffId = signal<string | null>(null);

  readonly title = computed(() => (this.isEdit() ? 'Cập nhật nhân viên' : 'Thêm mới nhân viên'));

  private readonly formModelDefaults = {
    name: '',
    email: '',
    password: '',
    role_id: null as number | null,
    status: AccountStatus.ACTIVE as AccountStatus,
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    { key: 'name', label: 'Họ tên', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    ...(this.isEdit()
      ? [
          {
            key: 'password' as const,
            label: 'Mật khẩu mới',
            type: 'password' as const,
            required: false,
            hint: 'Để trống nếu không đổi mật khẩu',
          },
        ]
      : [
          {
            key: 'password' as const,
            label: 'Mật khẩu',
            type: 'password' as const,
            required: true,
            hint: 'Tối thiểu 6 ký tự',
          },
        ]),
    {
      key: 'role_id',
      label: 'Vai trò',
      type: 'select',
      required: true,
      options: [
        { label: '-- Chọn vai trò --', value: null },
        ...this.roles().map((r) => ({ label: r.name, value: r.id })),
      ],
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'select',
      options: [
        { label: 'Hoạt động', value: AccountStatus.ACTIVE },
        { label: 'Chờ xử lý', value: AccountStatus.PENDING },
        { label: 'Đã khóa', value: AccountStatus.BLOCKED },
      ],
    },
  ]);

  form = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    role_id: [null as number | null, [Validators.required]],
    status: [AccountStatus.ACTIVE],
  });

  readonly selectedRole = computed(() => {
    const roleId = this.form.get('role_id')?.value;
    if (roleId == null) return null;
    return this.roles().find((r) => r.id === Number(roleId)) ?? null;
  });

  constructor() {
    this.rolesService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.roles.set(res.data),
      error: () => this.roles.set([]),
    });

    const id = this.route.snapshot.params['id'] as string | undefined;
    if (id) {
      this.isEdit.set(true);
      this.staffId.set(id);
      this.staffService.getById(id).subscribe({
        next: (staff) => {
          this.form.patchValue({
            name: staff.name ?? '',
            email: staff.email ?? '',
            role_id: (staff as any).role_id ?? staff.role?.id ?? null,
            status: staff.status ?? AccountStatus.ACTIVE,
          });
        },
      });
    } else {
      this.isEdit.set(false);
      this.staffId.set(null);
      this.form.get('password')?.addValidators([Validators.required]);
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  onSubmit(payload: typeof this.formModelDefaults) {
    this.loading.set(true);
    if (!this.isEdit()) {
      const createPayload: CreateStaffPayload = {
        name: payload.name,
        email: payload.email,
        password: payload.password,
        role_id: Number(payload.role_id),
        status: payload.status,
      };

      this.staffService.add(createPayload).subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/admin/staffs']);
        },
        error: () => {
          this.loading.set(false);
        },
      });
      return;
    }

    const id = this.staffId();
    if (!id) {
      this.loading.set(false);
      return;
    }

    const updatePayload: UpdateStaffPayload = {
      name: payload.name,
      email: payload.email,
      role_id: payload.role_id == null ? undefined : Number(payload.role_id),
      status: payload.status,
    };
    if (payload.password && payload.password.trim().length > 0) {
      updatePayload.password = payload.password;
    }

    this.staffService.edit(id, updatePayload).subscribe({
      next: () => {
        this.loading.set(false);

        Swal.fire({
          title: 'Thành công!',
          text: 'Thông tin nhân viên đã được cập nhật.',
          icon: 'success',
        });
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire({
          title: 'Lỗi!',
          text: 'Không thể cập nhật thông tin. Vui lòng thử lại.',
          icon: 'error',
        });
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/staffs']);
  }
}
