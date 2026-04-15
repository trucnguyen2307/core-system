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
  templateUrl: './detail.html',
})
export class UserDetailComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  userId = signal<string | null>(null);

  // 1. Model Mặc định
  private readonly formModelDefaults = {
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    status: AccountStatus.ACTIVE as AccountStatus,
  };

  // 2. Cấu trúc Giao diện Form
  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'fullName',
      label: 'Họ và tên',
      type: 'text',
      required: true,
      placeholder: 'Nhập họ tên khách hàng',
    },
    {
      key: 'email',
      label: 'Địa chỉ Email',
      type: 'email',
      required: true,
      placeholder: 'email@example.com',
    },
    {
      key: 'password',
      label: this.isEdit() ? 'Mật khẩu mới' : 'Mật khẩu',
      type: 'password',
      showPasswordToggle: true,
      required: !this.isEdit(), // Không bắt buộc nếu đang ở chế độ Edit
      hint: this.isEdit() ? 'Để trống nếu không muốn đổi mật khẩu' : 'Mật khẩu truy cập hệ thống',
    },
    {
      key: 'phone',
      label: 'Số điện thoại',
      type: 'text',
      placeholder: 'Nhập số điện thoại (Không bắt buộc)',
    },
    {
      key: 'address',
      label: 'Địa chỉ (Bắt buộc)',
      type: 'textarea',
      required: true,
      placeholder: 'Nhập địa chỉ đầy đủ...',
    },
    {
      key: 'status',
      label: 'Trạng thái hoạt động',
      type: 'select',
      required: true,
      options: [
        { label: 'Hoạt động', value: AccountStatus.ACTIVE },
        { label: 'Chờ xử lý', value: AccountStatus.PENDING },
        { label: 'Đã khóa', value: AccountStatus.BLOCKED },
      ],
    },
  ]);

  // 3. Khởi tạo Reactive Form
  form = this.fb.group({
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: [''], // Add/Remove validator dynamically below
    phone: [''],
    address: ['', [Validators.required]],
    status: [AccountStatus.ACTIVE, [Validators.required]],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit.set(true);
      this.userId.set(id);
      this.loadUserData(id);
    } else {
      // Nếu là tạo mới, bắt buộc nhập password
      this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  private loadUserData(id: string) {
    this.userService.getById(id).subscribe({
      next: (user: any) => {
        // Có thể server bọc data trong res.data hoặc trả thẳng
        const data = user.data || user;
        this.form.patchValue({
          fullName: data.fullName ?? '',
          email: data.email ?? '',
          phone: data.phone ?? '',
          address: data.address ?? '',
          status: data.status ?? AccountStatus.ACTIVE,
        });
      },
    });
  }

  onSubmit(eventPayload?: any) {
    this.loading.set(true);
    const rawData = this.form.getRawValue();

    // Lọc bỏ password nếu nó rỗng (trường hợp Admin không muốn đổi mật khẩu của khách)
    const payload: any = {
      fullName: rawData.fullName,
      email: rawData.email,
      phone: rawData.phone,
      address: rawData.address,
      status: rawData.status,
    };

    if (rawData.password) {
      payload.password = rawData.password;
    }

    const request$ = this.isEdit()
      ? this.userService.edit(this.userId()!, payload)
      : this.userService.add(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Thành công', 'Thông tin khách hàng đã được lưu', 'success');
        this.router.navigate(['/admin/users']);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Thất bại', 'Vui lòng kiểm tra lại thông tin. Email có thể đã tồn tại.', 'error');
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/users']);
  }
}
