import { Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Category } from '../model/category.model';
import { CategoryService } from '../service/category.service';
import {
  TableColumn,
  TableActionEvent,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './category_list.html',
})
export class CategoryList {
  private categoryService = inject(CategoryService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Category>;

  readonly categoryColumns: TableColumn<Category>[] = [
    {
      key: 'sort',
      label: 'STT',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    {
      key: 'category_code',
      label: 'Code',
      type: 'badge',
      align: 'center',
    },
    {
      key: 'name',
      label: 'Category Name',
      type: 'text',
      align: 'left',
    },
    {
      key: 'image_url',
      label: 'Image',
      type: 'image',
      align: 'center',
    },
    {
      key: 'description',
      label: 'Description ',
      type: 'text',
      align: 'left',
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  listCategories: (params: {
    page: number;
    limit: number;
  }) => Observable<PaginatedResponse<Category>> = (params) => this.categoryService.paginate(params);

  handleTableAction(event: TableActionEvent<Category>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.categoryService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }

      case 'add':
        this.router.navigate(['/admin/categories/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/categories/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Category?',
              text: `This action cannot be undone. Delete "${item.name}"?`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.categoryService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
