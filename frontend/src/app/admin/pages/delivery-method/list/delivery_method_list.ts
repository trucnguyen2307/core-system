import { Component, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { ActionHelper } from '@core/utils/action.helper';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable } from 'rxjs';
import { DeliveryMethodService } from '../service/delivery_method.service';
import { DeliveryMethod } from '../model/delivery-method.model';

@Component({
  selector: 'app-delivery-method-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './delivery_method_list.html',
})
export class DeliveryMethodList {
  private deliveryMethodService = inject(DeliveryMethodService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<DeliveryMethod>;

  private readonly usd = (val: number | string) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(val ?? 0))} $`;

  fetchData = (params: any): Observable<PaginatedResponse<DeliveryMethod>> =>
    this.deliveryMethodService.paginate(params);

  tableColumns: TableColumn<DeliveryMethod>[] = [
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
      label: 'Name',
      type: 'text',
      align: 'left',
    },
    {
      key: 'price',
      label: 'Shipping Price',
      type: 'text',
      align: 'center',
      value: (row: DeliveryMethod) => {
        const price = Number(row.price ?? 0);

        return this.usd(price);
      },
    },
    {
      key: 'estimated_time',
      label: 'Est. Time',
      type: 'text',
      align: 'center',
    },
    {
      key: 'is_active',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (row) => row.is_active,
      statusConfig: [
        { value: true, label: 'Active', class: 'text-emerald-600' },
        { value: false, label: 'Inactive', class: 'text-rose-600' },
      ],
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  handleTableAction(event: TableActionEvent<DeliveryMethod>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        if (item) {
          const id = item.id;
          const sort = Number(event.value);
          if (!Number.isInteger(sort) || sort < 1) return;
          this.deliveryMethodService.sort(id, sort).subscribe(() => {
            this.table?.refresh();
          });
        }
        break;
      }
      case 'add':
        this.router.navigate(['/admin/delivery-methods/create']);
        break;
      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/delivery-methods/edit', item.id]);
        }
        break;
      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Delivery Method?',
              text: `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
            },
            () => this.deliveryMethodService.remove(item!.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }

  onCancel() {
    this.router.navigate(['/admin/delivery-methods']);
  }
}
