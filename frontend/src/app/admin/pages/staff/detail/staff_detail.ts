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
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  roles = signal<Role[]>([]);
  isEdit = signal(false);
  staffId = signal<string | null>(null);

  // Form Model định nghĩa cấu trúc dữ liệu
  private readonly formModelDefaults = {
    name: '',
    email: '',
    password: '',
    role_id: null as number | null,
    status: AccountStatus.ACTIVE as AccountStatus,
  };

  // Cấu hình các field truyền vào Generic Form
  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'name',
      label: 'Họ tên nhân viên',
      type: 'text',
      required: true,
      placeholder: 'Ví dụ: Nguyễn Văn A',
    },
    {
      key: 'email',
      label: 'Địa chỉ Email',
      type: 'email',
      required: true,
      placeholder: 'email@company.com',
    },
    {
      key: 'password',
      label: this.isEdit() ? 'Mật khẩu mới' : 'Mật khẩu',
      type: 'password',
      showPasswordToggle: true, // Hiện nút xem mật khẩu
      required: !this.isEdit(), // Edit thì không bắt buộc
      hint: this.isEdit() ? 'Để trống nếu không muốn đổi' : 'Tối thiểu 6 ký tự',
    },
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
      label: 'Trạng thái hoạt động',
      type: 'select',
      options: [
        { label: 'Hoạt động', value: AccountStatus.ACTIVE },
        { label: 'Chờ xử lý', value: AccountStatus.PENDING },
        { label: 'Đã khóa', value: AccountStatus.BLOCKED },
      ],
    },
  ]);

  // Khởi tạo FormGroup
  form = this.fb.group({
    avatar: [''],
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    role_id: [null as number | null, [Validators.required]],
    status: [AccountStatus.PENDING],
  });

  constructor() {
    // Load danh sách roles cho selectbox
    this.rolesService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.roles.set(res.data),
    });

    // Check chế độ Edit hay Create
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
          name: staff.name ?? '',
          email: staff.email ?? '',
          role_id: staff.role?.id ?? (staff as any).role_id ?? null,
          status: staff.status ?? AccountStatus.ACTIVE,
        });
      },
    });
  }

  onSubmit(payload: any) {
    this.loading.set(true);

    // Xử lý logic gửi API (Create hoặc Update)
    const request$ = this.isEdit()
      ? this.staffService.edit(this.staffId()!, payload)
      : this.staffService.add(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Thành công', 'Dữ liệu đã được lưu', 'success');
        this.router.navigate(['/admin/staffs']);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Thất bại', 'Vui lòng kiểm tra lại thông tin', 'error');
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/staffs']);
  }
}
