import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { OrderService } from '../service/order.service';
import { OrderStatus } from '../model/order.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgIconsModule],
  templateUrl: './detail.html',
})
export class OrderDetail implements OnInit {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public orderForm!: FormGroup;
  private orderId: string = '';

  constructor() {
    this.orderForm = this.fb.group({
      order_code: [{ value: '', disabled: true }],
      user_id: [{ value: '', disabled: true }],
      staff_id: ['', [Validators.required]],
      shipping_address: [{ value: '', disabled: true }],
      status: ['', [Validators.required]],
      delivery_type: [{ value: '', disabled: true }],
      total_amount: [0]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.orderId = id;
      this.loadOrderDetail(id);
    }
  }

 private loadOrderDetail(id: string) {
  console.log('--- BẮT ĐẦU LOAD DETAIL CHO ID:', id);
  
  this.orderService.getById(id).subscribe({
    next: (res: any) => {
      console.log('Dữ liệu từ BaseService nhả ra:', res);

      if (res) {
        this.orderForm.patchValue({
          order_code: res.order_code,
          user_id: res.user_id,
          staff_id: res.staff_id,
          shipping_address: res.shipping_address,
          status: res.status,
          delivery_type: res.delivery_type,
          total_amount: res.total_amount
        });
        
        this.orderForm.updateValueAndValidity();
        console.log('Đã đổ dữ liệu vào Form thành công!');
      } else {
        console.error('BaseService trả về undefined. Có thể record này đã bị xóa hoặc API sai cấu trúc data.');
      }
    },
    error: (err) => {
      console.error('Lỗi tại Network/Server:', err);
    }
  });
}

  onSubmit() {
    if (this.orderForm.invalid) return;

    const newStatus = this.orderForm.get('status')?.value;
    const staffId = this.orderForm.get('staff_id')?.value;

    Swal.fire({
      title: 'Xác nhận cập nhật?',
      text: `Chuyển đơn hàng sang trạng thái ${newStatus}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#000',
      confirmButtonText: 'Đồng ý'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.showLoading();
        this.orderService.edit(this.orderId, { status: newStatus, staff_id: staffId }).subscribe({
          next: () => {
            Swal.fire('Thành công', 'Đơn hàng đã được cập nhật', 'success');
            this.loadOrderDetail(this.orderId);
          },
          error: (err) => Swal.fire('Thất bại', 'Không thể cập nhật trạng thái', 'error')
        });
      }
    });
  }
}