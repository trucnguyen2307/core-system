import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { TableListComponent } from '@admin/components/table-list/table-list';

import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';

import { PaginatedResponse } from '@models/pagination-model';

import { PaymentMethod } from '../model/payment-method.model';
import { PaymentMethodService } from '../service/payment-method.service';

@Component({
  selector: 'app-payment-method-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './payment-method-list.html',
})
export class PaymentMethodListComponent {
  private service = inject(PaymentMethodService);
  private router = inject(Router);

  @ViewChild(TableListComponent)
  private table?: TableListComponent<PaymentMethod>;

  readonly columns: TableColumn<PaymentMethod>[] = [
    {
      key: 'sort',
      label: '#',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    {
      key: 'code',
      label: 'Code',
      type: 'badge',
      align: 'center',
    },
    {
      key: 'name',
      label: 'Payment Method Name',
      type: 'text',
    },
    {
      key: 'is_active',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (row) => (row.is_active ? 'ACTIVE' : 'INACTIVE'),
      statusConfig: [
        {
          value: 'ACTIVE',
          label: 'Active',
          class: 'text-green-600',
        },
        {
          value: 'INACTIVE',
          label: 'Inactive',
          class: 'text-red-500',
        },
      ],
    },
    {
      key: 'createdAt',
      label: 'Created Date',
      type: 'text',
      align: 'center',
      value: (row) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  fetchPaymentMethods = (params: any): Observable<PaginatedResponse<PaymentMethod>> => {
    return this.service.paginate(params);
  };

  handleTableAction(event: TableActionEvent<PaymentMethod>) {
    const item = event.item;

    switch (event.action) {
      case 'add':
        this.router.navigate(['/admin/payment-methods/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/payment-methods', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          this.service.remove(item.id).subscribe(() => {
            this.table?.refresh();
          });
        }
        break;

      case 'sort':
        if (item?.id && event.value) {
          this.service.sort(item.id, Number(event.value)).subscribe(() => {
            this.table?.refresh();
          });
        }
        break;
    }
  }
}
