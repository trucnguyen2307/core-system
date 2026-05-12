import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject, signal } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { Product } from '../model/product.model';
import { ProductService } from '../service/product.service';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './product_list.html',
})
export class ProductList {
  private productService = inject(ProductService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Product>;

  readonly exporting = signal(false);

  readonly usd = (val: number) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(val ?? 0))} $`;

  readonly productColumns: TableColumn<Product>[] = [
    {
      key: 'sort',
      label: '#',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    {
      key: 'product_code',
      label: 'Code',
      type: 'badge',
      align: 'center',
    },
    {
      key: 'name',
      label: 'Product Name',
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
      key: 'price',
      label: 'Price',
      type: 'text',
      align: 'left',
      value: (row) => this.usd(row.price),
    },
    {
      key: 'stock',
      label: 'Stock',
      type: 'text',
      align: 'center',
    },
    {
      key: 'category',
      label: 'Category',
      type: 'text',
      align: 'center',
      value: (row: Product) => row.category?.name || 'N/A',
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  listProducts: (params: {
    page: number;
    limit: number;
  }) => Observable<PaginatedResponse<Product>> = (params) => this.productService.paginate(params);

  handleExport() {
    if (this.exporting()) return;
    this.exporting.set(true);
    this.productService.exportExcel().subscribe({
      next: () => this.exporting.set(false),
      error: () => this.exporting.set(false),
    });
  }

  handleTableAction(event: TableActionEvent<Product>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.productService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }

      case 'add':
        this.router.navigate(['/admin/products/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/products/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Product?',
              text: `This action cannot be undone. Delete "${item.name}"?`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.productService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
