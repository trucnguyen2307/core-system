// src/app/admin/pages/orders/detail/order_detail.ts
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { ProductService } from '@admin/pages/products/service/product.service';
import { Staff } from '@admin/pages/staff/model/staff.model';
import { StaffService } from '@admin/pages/staff/service/staff.service';
import { User } from '@admin/pages/users/model/user.model';
import { UserService } from '@admin/pages/users/service/user.service';
import { DeliveryType, Order, OrderStatus } from '../model/order.model';
import { OrderService } from '../service/order.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './detail.html',
})
export class OrderDetail {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private staffService = inject(StaffService);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);

  loading = signal(false);
  staffs = signal<Staff[]>([]);
  isEdit = signal(false);
  orderId = signal<string | null>(null);
  products = signal<any[]>([]);
  users = signal<User[]>([]);
  currentOrder = signal<any>(null); // Lưu toàn bộ data đơn hàng
  firstItem = signal<any>(null); // Lưu riêng cái sản phẩm đầu tiên

  // 1. Định nghĩa Model mặc định
  private readonly formModelDefaults = {
    order_code: '',
    total_amount: 0,
    shipping_address: '',
    delivery_type: DeliveryType.STANDARD as DeliveryType,
    status: OrderStatus.PENDING as OrderStatus,
    staff_id: null as string | null,
    user_id: null as string | null,
  };

  // 2. Cấu hình các trường hiển thị trên Generic Form
  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'order_code',
      label: 'Mã đơn hàng',
      type: 'text',
      readonly: true,
      placeholder: 'Tự động tạo...',
    },
    {
      key: 'total_amount',
      label: 'Tổng tiền (VNĐ)',
      type: 'number',
      readonly: this.isEdit(),
      required: true,
    },
    {
      key: 'shipping_address',
      label: 'Địa chỉ giao hàng',
      type: 'textarea',
      required: true,
      placeholder: 'Nhập địa chỉ chi tiết...',
    },
    {
      key: 'delivery_type',
      label: 'Hình thức giao hàng',
      type: 'select',
      required: true,
      options: [
        { label: 'Tiêu chuẩn', value: DeliveryType.STANDARD },
        { label: 'Hỏa tốc', value: DeliveryType.EXPRESS },
      ],
    },
    {
      key: 'status',
      label: 'Trạng thái đơn hàng',
      type: 'select',
      required: true,
      options: [
        { label: 'Chờ xử lý', value: OrderStatus.PENDING },
        { label: 'Đang giao', value: OrderStatus.SHIPPED },
        { label: 'Đã giao', value: OrderStatus.DELIVERED },
        { label: 'Đã hủy', value: OrderStatus.CANCELLED },
      ],
    },
    {
      key: 'staff_id',
      label: 'Nhân viên phụ trách',
      type: 'select',
      options: [
        { label: '-- Chưa gán nhân viên --', value: null },
        ...this.staffs().map((s) => ({ label: s.name ?? 'Nhân viên chưa có tên', value: s.id })),
      ],
    },
    {
      key: 'user_id',
      label: 'Khách hàng (Người mua)',
      type: 'select',
      required: true,
      readonly: this.isEdit(),
      options: [
        { label: '-- Chọn khách hàng --', value: null },
        ...this.users().map((u) => ({
          label: `${u.fullName} (${u.phone || u.email})`,
          value: u.id,
        })),
      ],
    },
  ]);

  form = this.fb.group({
    order_code: [{ value: '', disabled: true }],
    total_amount: [0, [Validators.required, Validators.min(0)]],
    shipping_address: ['', [Validators.required]],
    delivery_type: [DeliveryType.STANDARD, [Validators.required]],
    status: [OrderStatus.PENDING, [Validators.required]],
    staff_id: [null as string | null],
    user_id: [null as string | null, [Validators.required]],
    items: this.fb.array([]), // 👈 Mảng chứa các sản phẩm
  });

  // --- CÁC HÀM QUẢN LÝ FORM ARRAY SẢN PHẨM ---
  get itemsArray() {
    return this.form.get('items') as FormArray;
  }

  createItemFormGroup(productId = '', quantity = 1) {
    return this.fb.group({
      product_id: [productId, Validators.required],
      quantity: [quantity, [Validators.required, Validators.min(1)]],
    });
  }

  addItem() {
    this.itemsArray.push(this.createItemFormGroup());
  }

  removeItem(index: number) {
    this.itemsArray.removeAt(index);
  }

  constructor() {
    this.staffService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.staffs.set(res.data),
    });

    this.productService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.products.set(res.data),
    });

    this.userService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res: any) => this.users.set(res.data),
    });

    this.itemsArray.valueChanges.subscribe(() => {
      this.calculateTotalAmount();
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit.set(true);
      this.orderId.set(id);
      this.form.get('user_id')?.disable();
      this.form.get('total_amount')?.disable();
      this.loadOrderData(id);
    } else {
      // Khởi tạo 1 dòng sản phẩm trống nếu là tạo mới
      this.addItem();
    }
  }

  private calculateTotalAmount() {
    const items = this.itemsArray.getRawValue();
    const allProducts = this.products();

    const total = items.reduce((sum, item) => {
      // Tìm sản phẩm trong danh sách để lấy giá tiền
      const product = allProducts.find((p) => p.product_code === item.product_id);
      const price = product?.price || 0;
      const quantity = Number(item.quantity) || 0;

      return sum + price * quantity;
    }, 0);
    this.form.patchValue({ total_amount: total }, { emitEvent: false });
  }

  private loadOrderData(id: string) {
    this.orderService.getById(id).subscribe({
      next: (res: any) => {
        const orderData = res.data || res;
        this.currentOrder.set(orderData);

        // 1. Vá dữ liệu chung
        this.form.patchValue({
          order_code: orderData.order_code,
          total_amount: orderData.total_amount,
          shipping_address: orderData.shipping_address ?? '',
          delivery_type: orderData.delivery_type ?? DeliveryType.STANDARD,
          status: orderData.status ?? OrderStatus.PENDING,
          staff_id: orderData.staff?.id ?? orderData['staff_id'] ?? null,
          user_id: orderData.user?.id ?? orderData['user_id'] ?? null,
        });

        // 2. Xóa mảng trống và đổ dữ liệu sản phẩm từ API vào
        this.itemsArray.clear();
        const itemsList = orderData.order_items || orderData.items || [];

        itemsList.forEach((item: any) => {
          const pId = item.product?.product_code || item.product_id || '';
          const qty = item.quantity || 1;
          this.itemsArray.push(this.createItemFormGroup(pId, qty));
        });

        // 3. Khóa không cho đổi sản phẩm khi edit
        if (this.isEdit()) {
          this.itemsArray.disable();
        }
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu đơn hàng:', err);
      },
    });
  }

  onSubmit(eventPayload?: any) {
    this.loading.set(true);
    const rawData = this.form.getRawValue();

    // Nếu mảng items rỗng, cảnh báo người dùng
    if (!rawData.items || rawData.items.length === 0) {
      this.loading.set(false);
      Swal.fire('Cảnh báo', 'Vui lòng chọn ít nhất một sản phẩm', 'warning');
      return;
    }

    const payload: Partial<Order> = {
      total_amount: rawData.total_amount ?? 0,
      shipping_address: rawData.shipping_address ?? '',
      delivery_type: rawData.delivery_type ?? DeliveryType.STANDARD,
      status: rawData.status ?? OrderStatus.PENDING,
      staff_id: rawData.staff_id,
      user_id: rawData.user_id ?? '',

      // Đẩy mảng items đã định dạng chuẩn xác
      items: rawData.items.map((item: any) => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
      })),
    };

    const request$ = this.isEdit()
      ? this.orderService.edit(this.orderId()!, payload)
      : this.orderService.add(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Thành công', 'Thông tin đơn hàng đã được cập nhật', 'success');
        this.router.navigate(['/admin/orders']);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Thất bại', 'Đã có lỗi xảy ra, vui lòng thử lại', 'error');
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/orders']);
  }
}
