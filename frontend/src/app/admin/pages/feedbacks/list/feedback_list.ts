import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable } from 'rxjs';
import { ActionHelper } from '@core/utils/action.helper';
import { Feedback } from '../model/feedback.model';
import { AdminFeedbackService } from '../service/feedback.service';

@Component({
  selector: 'app-feedback-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './feedback_list.html',
})
export class FeedbackList {
  private feedbackService = inject(AdminFeedbackService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Feedback>;

  readonly feedbackColumns: TableColumn<Feedback>[] = [
    { key: 'sort', label: '#', type: 'sort', align: 'center' },
    {
      key: 'rating',
      label: 'Rating',
      type: 'text',
      align: 'center',
      value: (row) => (row.rating ? `${row.rating}/5` : '-'),
    },
    {
      key: 'source',
      label: 'Source',
      type: 'status',
      align: 'center',
      value: (row) => (row.staff_id ? 'STAFF' : 'CUSTOMER'),
      statusConfig: [
        { value: 'CUSTOMER', label: 'Customer', class: 'text-blue-600' },
        { value: 'STAFF', label: 'Staff', class: 'text-emerald-600' },
      ],
    },
    {
      key: 'comment',
      label: 'Comment',
      type: 'text',
      align: 'left',
      value: (row) => this.truncate(row.comment || '-', 90),
    },
    {
      key: 'images',
      label: 'Images',
      type: 'images',
      align: 'center',
      value: (row) => row.images || [],
    },
    {
      key: 'user',
      label: 'Customer',
      type: 'text',
      align: 'left',
      value: (row) => row.user?.fullName || row.user?.email || row.user_id,
    },
    {
      key: 'product',
      label: 'Product Name',
      type: 'text',
      align: 'left',
      value: (row) => row.product?.name || row.product?.product_code || `Product #${row.product_id}`,
      link: (row) => {
        const productId = row.product?.id ?? row.product_id;
        return productId ? ['/product-detail', productId] : null;
      },
    },
    {
      key: 'staff',
      label: 'Staff',
      type: 'text',
      align: 'left',
      value: (row) => row.staff?.name || row.staff?.email || row.staff_id || '-',
    },
    {
      key: 'createdAt',
      label: 'Created',
      type: 'text',
      align: 'center',
      value: (row) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
    },
    { key: 'actions', label: 'Actions', type: 'action', align: 'center' },
  ];

  listFeedbacks: (params: any) => Observable<PaginatedResponse<Feedback>> = (params) =>
    this.feedbackService.paginate(params);

  private truncate(value: string, maxLength: number) {
    return value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;
  }

  handleTableAction(event: TableActionEvent<Feedback>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.feedbackService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }
      case 'add':
        this.router.navigate(['/admin/feedbacks/create']);
        break;
      case 'reply':
        if (item?.id) {
          this.router.navigate(['/admin/feedbacks/reply', item.id]);
        }
        break;
      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/feedbacks/edit', item.id]);
        }
        break;
      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Feedback?',
              text: 'This feedback will be removed from the system.',
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.feedbackService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
