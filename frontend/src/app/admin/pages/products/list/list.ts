import {
  Component,
  ViewChild,
  inject,
  OnInit,
  AfterViewInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { DialogService } from '@core/services/dialog.service';
import { Product } from '../model/product.model';
import { ProductService } from '../service/product.service';
import { TableActionEvent, TableColumn } from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { NgIconsModule } from '@ng-icons/core';
import { CategoryService } from '@admin/pages/categories/service/category.service';
import { Category } from '@admin/pages/categories/model/category.model';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './product_list.html',
})
export class ProductList implements OnInit, AfterViewInit {
  // --- Dependency Injection ---
  private productService = inject(ProductService);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private dialogService = inject(DialogService);
  private categoryService = inject(CategoryService);
  private cdr = inject(ChangeDetectorRef);

  // --- ViewChild ---
  @ViewChild(TableListComponent) private table?: TableListComponent<Product>;

  // --- Data & Filters ---
  categories: Category[] = [];
  filterParams = {
    search: '',
    categoryId: ''
  };

  private searchSubject = new Subject<string>();

  // --- Cấu hình cột hiển thị ---
  readonly productColumns: TableColumn<Product>[] = [
    {
      key: 'image_url',
      label: 'Ảnh',
      type: 'image',
      align: 'center',
      // Check kỹ đường dẫn ảnh, đảm bảo không bị dính 2 dấu gạch chéo //
      value: (row) => {
        if (!row.image_url) return 'assets/images/no-image.png';
        const baseUrl = 'http://localhost:3000';
        return row.image_url.startsWith('/') ? `${baseUrl}${row.image_url}` : `${baseUrl}/${row.image_url}`;
      }
    },
    { key: 'product_code', label: 'Mã SP', type: 'badge', align: 'left' },
    { key: 'name', label: 'Tên sản phẩm', type: 'text', align: 'left' },
    { key: 'category', label: 'Danh mục', value: (row) => row.category?.name || '---' },
    {
      key: 'price',
      label: 'Giá bán',
      align: 'right',
      value: (row) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(row.price)
    },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  ngOnInit() {
    this.loadCategories();

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchValue => {
      this.filterParams.search = searchValue;
      // Đẩy refresh vào macro-task để tránh lỗi NG0100 khi user đang gõ
      setTimeout(() => {
        this.table?.refresh();
      });
    });
  }

  ngAfterViewInit() {
    // Ép Angular cập nhật lại state sau khi view con (Table) đã khởi tạo xong
    this.cdr.detectChanges();
  }

  loadCategories() {
    this.categoryService.getAll().subscribe((res: any) => {
      this.categories = res?.data || res;
      // Cập nhật lại view sau khi có dữ liệu danh mục đổ về
      this.cdr.detectChanges();
    });
  }

  listProducts = (paginationParams: { page: number; limit: number }) => {
    const finalParams = { ...paginationParams, ...this.filterParams };
    return this.productService.paginate(finalParams);
  };

  onSearch(event: any) {
    const value = event.target.value;
    this.searchSubject.next(value);
  }

  onCategoryChange(event: any) {
    this.filterParams.categoryId = event.target.value;
    // Tương tự search, bọc refresh để đảm bảo an toàn cho vòng check của Angular
    setTimeout(() => {
      this.table?.refresh();
    });
  }

  handleTableAction(event: TableActionEvent<Product>) {
    switch (event.action) {
      case 'edit':
        if (event.item?.id) {
          this.router.navigate(['/admin/products/edit', event.item.product_code]);
        }
        break;
      case 'add':
        this.router.navigate(['/admin/products/create']);
        break;
      case 'delete':
        if (event.item) {
          this.onDeleteConfirm(event.item);
        }
        break;
    }
  }

  private onDeleteConfirm(item: Product) {
    this.dialogService.confirmDelete(item.name).then((result) => {
      if (result.isConfirmed) {
        this.productService.remove(item.id).subscribe({
          next: () => {
            this.toastr.success(`Đã xóa sản phẩm ${item.product_code}`);
            this.table?.refresh();
          },
          error: () => this.toastr.error('Không thể xóa sản phẩm này!')
        });
      }
    });
  }
}
