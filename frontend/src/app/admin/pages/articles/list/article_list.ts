import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';
import { ArticleService } from '../service/article.service';
import { Article } from '../model/article.model';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app_article_list',
  standalone: true,
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './article_list.html',
})
export class ArticleList {
  private articleService = inject(ArticleService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Article>;

  readonly articleColumns: TableColumn<Article>[] = [
    {
      key: 'id',
      label: '#',
      type: 'text',
      align: 'center',
    },
    {
      key: 'image',
      label: 'Image',
      type: 'image',
      align: 'center',
    },
    {
      key: 'name',
      label: 'Article Name',
      type: 'text',
      align: 'left',
    },
    {
      key: 'type',
      label: 'Type',
      type: 'badge',
      align: 'center',
      // Nếu type trả về in thường, bạn có thể viết hoa chữ cái đầu cho đẹp
      value: (row: Article) => row.type.toUpperCase(),
    },
    {
      key: 'sort',
      label: 'Sort',
      type: 'sort',
      align: 'center',
    },
    {
      key: 'created_at',
      label: 'Created At',
      type: 'text',
      align: 'center',
      value: (row: Article) => {
        const createdAt = row.createdAt ?? row.created_at;
        if (!createdAt) return 'N/A';
        return new Date(createdAt).toLocaleDateString('vi-VN');
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  listArticles: (params: {
    page: number;
    limit: number;
  }) => Observable<PaginatedResponse<Article>> = (params) => this.articleService.paginate(params);

  handleTableAction(event: TableActionEvent<Article>) {
    const item = event.item;

    switch (event.action) {
      case 'add':
        this.router.navigate(['/admin/articles/create']);
        break;

      case 'sort': {
        const id = item?.id;
        const sort = event.value;
        if (!id || sort === undefined) break;

        this.articleService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/articles/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Content?',
              text: `This action cannot be undone. Delete "${item.name}"?`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.articleService.remove(item.id), // Đảm bảo ArticleService có hàm remove()
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
