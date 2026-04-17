import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentHistoryService } from '../service/payment.service';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';

@Component({
  selector: 'app-payment-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './payment_history_detail.html',
})
export class PaymentDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PaymentHistoryService);

  payment = signal<any>(null);
  loading = signal(false);

  // 👉 form giả để satisfy generic-form
  dummyForm = new FormGroup({});

  constructor() {
    const id = this.route.snapshot.params['id'];
    console.log('PARAM ID:', id);

    if (id) {
      this.loadData(id);
    }
  }

  loadData(id: string) {
    this.loading.set(true);

    this.service.getById(Number(id)).subscribe({
      next: (res) => {
        console.log('PAYMENT DETAIL:', res);
        this.payment.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);
      },
    });
  }

  goBack() {
    this.router.navigate(['/admin/payment-history']);
  }

  getStatusLabel(status: string) {
    switch (status) {
      case 'SUCCESS':
        return 'Thành công';
      case 'PENDING':
        return 'Chờ xử lý';
      case 'FAILED':
        return 'Thất bại';
      case 'REFUNDED':
        return 'Hoàn tiền';
      default:
        return status;
    }
  }
}
