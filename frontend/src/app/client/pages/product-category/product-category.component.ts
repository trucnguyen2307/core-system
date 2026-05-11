import { Product } from '@admin/pages/products/model/product.model';
import { Category } from '@admin/pages/categories/model/category.model';
import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';
import { PaginationComponent } from '@client/components/pagination/pagination.component';
import { ProductCardComponent } from '@client/components/product-card/product-card.component';
import { QuickViewComponent } from '@client/components/quickview/quickview.component';
import { QuickViewService } from '@client/components/quickview/quickview.service';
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
    FormsModule,
  ],
  styleUrl: './product-category.component.css',
})
export class ProductCategoryComponent implements OnInit {
  productList = signal<Product[]>([]);
  categoryList = signal<Category[]>([]);
  currentPage = signal(1);
  totalPages = signal(1);
  currentSort = signal<string>('new');
  currentCategoryId = signal<number | null>(null);
  isQuickViewOpen = signal(false);
  selectedProduct = signal<Product | null>(null);
  minPriceInput = signal<number | string>('');
  maxPriceInput = signal<number | string>('');
  appliedMinPrice = signal<number | null>(null);
  appliedMaxPrice = signal<number | null>(null);
  viewMode = signal<'grid' | 'list'>('grid');
  currentSearch = signal<string | null>(null);
  searchInput = signal<string>('');

  private productService = inject(ClientProductService);
  private categoriesSevice = inject(ClientCategoryService);
  private route = inject(ActivatedRoute);
  private quickViewService = inject(QuickViewService);

  selectedCategory = computed(() => {
    const categoryId = this.currentCategoryId();
    if (!categoryId) return null;

    return this.categoryList().find((category) => category.id === categoryId) ?? null;
  });

  breadcrumbTitle = computed(() => {
    const selectedCategory = this.selectedCategory();
    const searchKeyword = this.currentSearch();

    if (selectedCategory) return selectedCategory.name;
    if (searchKeyword) return `Search: ${searchKeyword}`;

    return 'Shop';
  });

  breadcrumbData = computed<BreadcrumbItem[]>(() => {
    const selectedCategory = this.selectedCategory();
    const searchKeyword = this.currentSearch();

    if (selectedCategory) {
      return [{ label: 'Shop', link: '/product-category' }, { label: selectedCategory.name }];
    }

    if (searchKeyword) {
      return [{ label: 'Shop', link: '/product-category' }, { label: `Search: ${searchKeyword}` }];
    }

    return [{ label: 'Shop' }];
  });

  constructor() {}

  ngOnInit() {
    this.categoriesSevice.getAllCategories().subscribe({
      next: (res: Category[]) => {
        this.categoryList.set(res);
      },
      error: (err) => {
        console.log('Lỗi khi tải danh mục', err);
      },
    });

    this.route.queryParams.subscribe((params) => {
      const categoryId = this.parsePositiveNumber(params['categoryId']);
      const keyword = params['search'] ? String(params['search']).trim() : null;
      this.currentCategoryId.set(categoryId);
      this.currentSearch.set(keyword || null);
      this.searchInput.set(keyword || '');
      this.loadProducts(1);
    });
  }

  private parsePositiveNumber(value: unknown): number | null {
    if (value === undefined || value === null || value === '') return null;

    const parsedValue = Number(value);
    return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : null;
  }

  openQuickView(product: Product) {
    this.quickViewService.open(product);
  }

  onSortChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.currentSort.set(selectElement.value);
    this.loadProducts(1);
  }

  searchProducts() {
    const keyword = this.searchInput().trim();
    this.currentSearch.set(keyword || null);
    this.loadProducts(1);
  }

  clearSearch() {
    this.searchInput.set('');
    this.currentSearch.set(null);
    this.loadProducts(1);
  }

  searchPrice() {
    let min = Number(this.minPriceInput()) || 0;
    let max = Number(this.maxPriceInput()) || 0;
    if (min > 0 && max > 0 && min > max) {
      const temp = min;
      min = max;
      max = temp;

      this.minPriceInput.set(min);
      this.maxPriceInput.set(max);
    }
    this.appliedMinPrice.set(min > 0 ? min : null);
    this.appliedMaxPrice.set(max > 0 ? max : null);

    // Bắt đầu tìm kiếm từ trang 1
    this.loadProducts(1);
  }

  loadProducts(page: number) {
    this.currentPage.set(page);

    let params: any = {
      page: page,
      limit: 9,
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
    if (this.appliedMinPrice() !== null) {
      params.minPrice = this.appliedMinPrice();
    }
    if (this.appliedMaxPrice() !== null) {
      params.maxPrice = this.appliedMaxPrice();
    }
    const searchKeyword = this.currentSearch();
    if (searchKeyword) {
      params.search = searchKeyword;
      params.searchFields = ['name'];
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
