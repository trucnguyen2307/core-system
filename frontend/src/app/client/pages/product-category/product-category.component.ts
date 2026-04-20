import { Category, Product } from '@admin/pages/products/model/product.model';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';
import { PaginationComponent } from '@client/components/pagination/pagination.component';
import { ProductCardComponent } from '@client/components/product-card/product-card.component';
import { ClientCategoryService } from '@client/services/categoryproduct.service';
import { ClientProductService } from '@client/services/product.service';
import { PaginatedResponse } from '@models/pagination-model';

@Component({
  selector: 'app-product-category',
  standalone: true,
  templateUrl: './product-category.component.html',
  imports: [
    CommonModule,
    RouterLink,
    ProductCardComponent,
    BreadcrumbComponent,
    PaginationComponent,
  ],
})
export class ProductCategoryComponent implements OnInit {
  productList = signal<Product[]>([]);
  categoryList = signal<any[]>([]);
  currentPage = signal(1);
  totalPages = signal(1);
  currentSort = signal<string>('new');
  currentCategoryId = signal<number | null>(null);

  private productService = inject(ClientProductService);
  private categoriesSevice = inject(ClientCategoryService);
  private route = inject(ActivatedRoute);

  breadcrumbData: BreadcrumbItem[] = [
    { label: 'Pages', link: '#' },
    { label: 'Shop', link: '/product-category' },
    { label: 'Pet Shop Collection' },
  ];

  constructor() {}

  ngOnInit() {
    this.categoriesSevice.getAllCategories().subscribe({
      next: (res: any) => {
        this.categoryList.set(res);
      },
      error: (err) => {
        console.log('Lỗi khi tải danh mục', err);
      },
    });

    this.route.queryParams.subscribe((params) => {
      const categoryId = params['categoryId'] ? Number(params['categoryId']) : null;
      this.currentCategoryId.set(categoryId);
      this.loadProducts(1);
    });
  }

  onSortChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.currentSort.set(selectElement.value);
    this.loadProducts(1);
  }

  loadProducts(page: number) {
    this.currentPage.set(page);

    let params: any = {
      page: page,
      limit: 10,
    };

    const sortValue = this.currentSort();
    if (sortValue === 'price_ASC') {
      params.sortBy = 'price';
      params.order = 'ASC';
    } else if (sortValue === 'price_DESC') {
      params.sortBy = 'price';
      params.order = 'DESC';
    } else {
      params.sortBy = 'createdAt';
      params.order = 'DESC';
    }
    const categoryId = this.currentCategoryId();
    if (categoryId) {
      params.categoryId = categoryId;
    }
    this.productService.paginate(params).subscribe({
      next: (res: PaginatedResponse<Product>) => {
        this.productList.set(res.data);
        this.totalPages.set(res.meta.totalPages);
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách sản phẩm', err);
      },
    });
  }
}
