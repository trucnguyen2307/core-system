import {
  Component,
  ViewChild,
  inject,
  AfterViewInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { DialogService } from '@core/services/dialog.service';
import { Category } from '../model/category.model';
import { CategoryService } from '../service/category.service';
import { TableColumn, TableActionEvent } from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    CommonModule,
    TableListComponent
  ],
  templateUrl: './category_list.html',
})
export class CategoryList implements AfterViewInit {
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private dialogService = inject(DialogService);
  private cdr = inject(ChangeDetectorRef);

  // --- ViewChild giúp gọi hàm refresh của table giống Product ---
  @ViewChild(TableListComponent) private table?: TableListComponent<Category>;

  readonly categoryColumns: TableColumn<Category>[] = [
    { key: 'category_code', label: 'Mã', align: 'center', type: 'badge' },
    {
      key: 'image_url',
      label: 'Ảnh',
      type: 'image',
      align: 'center',
      // Xử lý đường dẫn ảnh giống Product
      value: (row) => {
        if (!row.image_url) return 'assets/images/no-image.png';
        const baseUrl = 'http://localhost:3000';
        return row.image_url.startsWith('/') ? `${baseUrl}${row.image_url}` : `${baseUrl}/${row.image_url}`;
      }
    },
    { key: 'name', label: 'Tên danh mục' },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  // Hàm gọi API phân trang
  listCategories = (params: { page: number; limit: number }) => this.categoryService.paginate(params);

  ngAfterViewInit() {
    // Cập nhật lại view sau khi Table đã khởi tạo
    this.cdr.detectChanges();
  }

  handleTableAction(event: TableActionEvent<Category>) {
    switch (event.action) {
      case 'edit':
        if (event.item?.category_code) {
          this.router.navigate(['/admin/categories/edit', event.item.category_code]);
        }
        break;
      case 'add':
        this.router.navigate(['/admin/categories/create']);
        break;
      case 'delete':
        if (event.item) {
          this.onDeleteConfirm(event.item);
        }
        break;
    }
  }

  private onDeleteConfirm(item: Category) {
    this.dialogService.confirmDelete(item.name).then((result) => {
      if (result.isConfirmed) {
        // Sử dụng xóa theo ID hoặc Code tùy vào cấu trúc Backend của bạn
        // Ở đây dùng removeByCode (nếu service có) hoặc dùng ID như cũ nhưng sửa lại refresh
        this.categoryService.remove(item.id).subscribe({
          next: () => {
            this.toastr.success(`Danh mục ${item.name} đã được xóa.`);
            this.table?.refresh(); // Dùng biến table đã khai báo ở ViewChild
          },
          error: () => this.toastr.error('Xóa thất bại!')
        });
      }
    });
  }
}
