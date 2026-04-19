import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { map, Observable } from 'rxjs';
import { PaymentHistoryService } from './service/payment.service';
import { PaymentHistory, PaymentMethod, PaymentStatus } from './model/payment_history.moddel';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-payment-history',
  templateUrl: './payment_history.html',
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class PaymentHistoryComponent implements OnInit {
  payments = signal<PaymentHistory[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  searchText = signal('');
  filterStatus = signal<PaymentStatus | ''>('');
  filterMethod = signal<PaymentMethod | ''>('');

  PaymentStatus = PaymentStatus;
  PaymentMethod = PaymentMethod;

  statusOptions = Object.values(PaymentStatus);
  methodOptions = Object.values(PaymentMethod);

  selectedPayment = signal<PaymentHistory | null>(null);
  showDetail = signal(false);

  constructor(private service: PaymentHistoryService) {}

  ngOnInit() {
    this.loadPayments();
  }

  loadPayments() {
    this.isLoading.set(true);
    this.error.set(null);
    this.service.getAll().subscribe({
      next: (data) => {
        this.payments.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Không thể tải dữ liệu thanh toán');
        this.isLoading.set(false);
      },
    });
  }

  filteredPayments = computed(() => {
    const search = this.searchText().toLowerCase();
    const status = this.filterStatus();
    const method = this.filterMethod();

    return this.payments().filter((p) => {
      const matchSearch =
        !search ||
        p.id.toString().includes(search) ||
        p.order_id.toString().includes(search) ||
        (p.transaction_code?.toLowerCase().includes(search) ?? false);

      const matchStatus = !status || p.status === status;
      const matchMethod = !method || p.payment_method === method;

      return matchSearch && matchStatus && matchMethod;
    });
  });

  openDetail(payment: PaymentHistory) {
    this.selectedPayment.set(payment);
    this.showDetail.set(true);
  }

  closeDetail() {
    this.showDetail.set(false);
    this.selectedPayment.set(null);
  }

  resetFilter() {
    this.searchText.set('');
    this.filterStatus.set('');
    this.filterMethod.set('');
  }

  getStatusClass(status?: PaymentStatus): string {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return 'bg-green-100 text-green-700';
      case PaymentStatus.PENDING:
        return 'bg-yellow-100 text-yellow-700';
      case PaymentStatus.FAILED:
        return 'bg-red-100 text-red-700';
      case PaymentStatus.REFUNDED:
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-500';
    }
  }

  getMethodIcon(method: PaymentMethod): string {
    switch (method) {
      case PaymentMethod.MOMO:
        return '💜';
      case PaymentMethod.CASH:
        return '💵';
      case PaymentMethod.SEPAY:
        return '💳';
      default:
        return '💰';
    }
  }

  getStatusLabel(status?: PaymentStatus): string {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return 'Thành công';
      case PaymentStatus.PENDING:
        return 'Chờ xử lý';
      case PaymentStatus.FAILED:
        return 'Thất bại';
      case PaymentStatus.REFUNDED:
        return 'Đã hoàn tiền';
      default:
        return 'Không rõ';
    }
  }
}
