import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable, switchMap } from 'rxjs';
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

  readonly filters = signal<TableFilterOption[]>([
    {
      key: 'product_id',
      label: 'Product',
      options: [],
    },
    {
      key: 'user_id',
      label: 'Customer',
      options: [],
    },
    {
      key: 'staff_id',
      label: 'Staff',
      options: [],
    },
    {
      key: 'status',
      label: 'Approval',
      options: [
        { label: 'Approved', value: 1 },
        { label: 'Pending', value: 0 },
      ],
    },
  ]);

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
      key: 'status',
      label: 'Approval',
      type: 'status',
      align: 'center',
      value: (row) => (row.status ? 'APPROVED' : 'PENDING'),
      statusConfig: [
        { value: 'APPROVED', label: 'Approved', class: 'text-emerald-600' },
        { value: 'PENDING', label: 'Pending', class: 'text-yellow-500' },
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
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  listFeedbacks: (params: any) => Observable<PaginatedResponse<Feedback>> = (params) =>
    this.feedbackService.paginate(params).pipe(
      switchMap(async (res) => {
        if (!res.data) return res;

        const data = await this.filterExistingFeedbackImages(res.data);
        const productMap = new Map<number, { label: string; value: any }>();
        const customerMap = new Map<string, { label: string; value: any }>();
        const staffMap = new Map<string, { label: string; value: any }>();

        data.forEach((feedback) => {
          const productId = feedback.product?.id ?? feedback.product_id;
          if (productId) {
            productMap.set(productId, {
              label:
                feedback.product?.name ||
                feedback.product?.product_code ||
                `Product #${productId}`,
              value: productId,
            });
          }

          if (feedback.user_id) {
            customerMap.set(feedback.user_id, {
              label: feedback.user?.fullName || feedback.user?.email || feedback.user_id,
              value: feedback.user_id,
            });
          }

          if (feedback.staff_id) {
            staffMap.set(feedback.staff_id, {
              label: feedback.staff?.name || feedback.staff?.email || feedback.staff_id,
              value: feedback.staff_id,
            });
          }
        });

        this.mergeFilterOptions('product_id', Array.from(productMap.values()));
        this.mergeFilterOptions('user_id', Array.from(customerMap.values()));
        this.mergeFilterOptions('staff_id', Array.from(staffMap.values()));

        return {
          ...res,
          data,
        };
      }),
    );

  private async filterExistingFeedbackImages(feedbacks: Feedback[]): Promise<Feedback[]> {
    return Promise.all(
      feedbacks.map(async (feedback) => {
        if (!feedback.images?.length) return feedback;

        const checks = await Promise.all(
          feedback.images.map(async (image) => ({
            image,
            exists: await this.imageExists(image),
          })),
        );

        return {
          ...feedback,
          images: checks.filter((item) => item.exists).map((item) => item.image),
        };
      }),
    );
  }

  private async imageExists(imageUrl: string): Promise<boolean> {
    if (!imageUrl) return false;
    if (imageUrl.startsWith('data:')) return true;

    try {
      const response = await fetch(imageUrl, {
        method: 'HEAD',
        cache: 'no-store',
      });

      return response.ok;
    } catch {
      return false;
    }
  }

  private truncate(value: string, maxLength: number) {
    return value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;
  }

  private mergeFilterOptions(key: string, options: { label: string; value: any }[]) {
    if (!options.length) return;

    this.filters.update((filters) =>
      filters.map((filter) => {
        if (filter.key !== key) return filter;

        return {
          ...filter,
          options: [
            ...filter.options,
            ...options.filter(
              (newOption) => !filter.options.some((option) => option.value === newOption.value),
            ),
          ],
        };
      }),
    );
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
      case 'toggle':
        if (item?.id) {
          this.feedbackService.edit(item.id, { status: !item.status }).subscribe(() => {
            this.table?.refresh();
          });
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
