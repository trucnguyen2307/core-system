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
import { Blog } from '../model/blog.model';
import { BlogService } from '../service/blog.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './blog_list.html',
})
export class BlogList {
  private blogService = inject(BlogService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Blog>;

  readonly blogColumns: TableColumn<Blog>[] = [
    {
      key: 'sort',
      label: '#',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    {
      key: 'image_url',
      label: 'Image',
      type: 'image',
      align: 'center',
      value: (row: Blog) => this.getImageUrl(row.image_url),
    },
    {
      key: 'title',
      label: 'Title',
      type: 'text',
      align: 'left',
    },
    {
      key: 'staff',
      label: 'Staff',
      type: 'text',
      align: 'left',
      value: (row: Blog) => row.staff?.name || row.staff?.email || row.staff_id,
    },
    {
      key: 'createdAt',
      label: 'Created At',
      type: 'text',
      align: 'center',
      value: (row: Blog) => {
        if (!row.createdAt) return 'N/A';
        return new Date(row.createdAt).toLocaleDateString('vi-VN');
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  listBlogs: (params: {
    page: number;
    limit: number;
  }) => Observable<PaginatedResponse<Blog>> = (params) => this.blogService.paginate(params);

  handleTableAction(event: TableActionEvent<Blog>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.blogService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }

      case 'add':
        this.router.navigate(['/admin/blogs/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/blogs/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Blog?',
              text: `This action cannot be undone. Delete "${item.title}"?`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.blogService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }

  private getImageUrl(imageUrl: string | null | undefined): string {
    if (!imageUrl) return '/images/no-image.jpg';
    if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) {
      return imageUrl;
    }

    if (imageUrl.startsWith('uploads/')) {
      return `${environment.apiSocket}/${imageUrl}`;
    }

    return `/${imageUrl}`;
  }
}
