import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { Category } from '../model/category.model';
import { CategoryService } from '../service/category.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIconsModule],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit {
  private categoryService = inject(CategoryService);

  // Dùng Signal để lưu danh sách danh mục
  public categories = signal<Category[]>([]);

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        // Xử lý linh hoạt nếu backend trả về object có field .data hoặc mảng trực tiếp

        this.categories.set(res.data || res); // Nếu res.data tồn tại thì dùng, ngược lại dùng res trực tiếp
      },
      error: (err) => console.error('Lỗi khi tải danh mục:', err)
    });
  }deleteCategory(code: any) {
    console.log('Giá trị nhận được từ HTML:', code);

    if (!code) {
      // Thay alert bằng Swal cho đẹp nè
      Swal.fire('Lỗi', 'Không tìm thấy mã danh mục!', 'error');
      return;
    }

    // Dùng Swal để hỏi xác nhận thay vì confirm() mặc định
    Swal.fire({
      title: 'Bạn có chắc chắn?',
      text: `Muốn xóa danh mục ${code} không?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000', // Màu đen cho sang trọng (Tone Éternelle)
      cancelButtonColor: '#d33',
      confirmButtonText: 'Đồng ý xóa',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        // Thực hiện xóa
        this.categoryService.remove(code).subscribe({
          next: () => {
            // Thông báo thành công
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Danh mục đã được loại bỏ thành công.',
              icon: 'success',
              confirmButtonColor: '#000'
            });
            this.loadCategories();
          },
          error: (err) => {
            console.error('Lỗi Backend:', err);
            // Thông báo lỗi
            Swal.fire('Thất bại', 'Bạn không có quyền hoặc lỗi hệ thống!', 'error');
          }
        });
      }
    });
  }
}

