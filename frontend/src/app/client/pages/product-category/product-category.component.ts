import { Category, Product } from '@admin/pages/products/model/product.model';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';
import { ProductCardComponent } from '@client/components/product-card/product-card.component';
import { ClientCategoryService } from '@client/services/categoryproduct.service';
import { ClientProductService } from '@client/services/product.service';
import { PaginatedResponse } from '@models/pagination-model';

@Component({
  selector: 'app-product-category',
  standalone: true,
  templateUrl: './product-category.component.html',
  imports: [CommonModule, RouterLink, ProductCardComponent, BreadcrumbComponent],
})
export class ProductCategoryComponent implements OnInit {
  productList = signal<Product[]>([]);
  categoryList = signal<any[]>([]);

  // TypeScript giờ đã hiểu inject là gì
  private productService = inject(ClientProductService);
  private categoriesSevice = inject(ClientCategoryService);

  breadcrumbData: BreadcrumbItem[] = [
    { label: 'Pages', link: '#' },
    { label: 'Shop', link: '/product-category' },
    { label: 'Pet Shop Collection' }, // Cấp mới bạn muốn thêm
  ];

  constructor() {}

  ngOnInit() {
    this.productService.paginate({ page: 1, limit: 10 }).subscribe({
      next: (res: PaginatedResponse<Product>) => {
        this.productList.set(res.data);
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách sản phẩm', err);
      },
    });

    this.categoriesSevice.getAllCategories().subscribe({
      next: (res: any) => {
        console.log('API Danh mục trả về:');
        this.categoryList.set(res);
      },
      error: (err) => {
        console.log('Lỗi khi tải danh mục', err);
      },
    });
  }

  sort() {}
}
