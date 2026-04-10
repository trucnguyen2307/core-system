import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { CategoryService } from '../service/category.service';
import { Category } from '../model/category.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgIconsModule],
  templateUrl: './detail.html',
})
export class Detail implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public categoryForm: FormGroup;
  public isEdit = false;
  public isViewMode = false;

  constructor() {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      // Để readonly thay vì disabled hoàn toàn để dễ gửi dữ liệu
      category_code: [{ value: '', disabled: true }],
      isActive: [true]
    });
  }

  ngOnInit() {
    // Lắng nghe thay đổi của Tên để định dạng Title Case và sinh Mã 2 chữ cái đầu
    this.categoryForm.get('name')?.valueChanges.subscribe(name => {
      if (!this.isViewMode && name) {
        // 1. Logic tự động viết hoa chữ cái đầu (Title Case)
        const formattedName = name.split(' ')
          .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');

        // Cập nhật lại ô Tên (dùng emitEvent: false để tránh lặp vô hạn)
        this.categoryForm.get('name')?.patchValue(formattedName, { emitEvent: false });

        // 2. Logic tự động sinh mã 2 chữ cái đầu
        const shortCode = this.generateShortCode(formattedName);
        this.categoryForm.get('category_code')?.patchValue(shortCode, { emitEvent: false });
      }
    });
    const code = this.route.snapshot.params['code'];
    if (code) {
      this.isEdit = true;
      this.isViewMode = true;
      this.loadCategoryDetail(code);
    } else {
      this.isEdit = false;
      this.isViewMode = false;
    }
  }

  // Hàm xử lý lấy 2 chữ cái đầu
private generateShortCode(text: string): string {
    if (!text) return '';
    return text
      .trim()
      .split(/\s+/)
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'D')
      .substring(0, 2); // Chỉ lấy đúng 2 chữ cái
  }

  private loadCategoryDetail(code: string) {
    this.categoryService.getByCode(code).subscribe({
      next: (res: any) => {
        const data = res.data ? res.data : res;
        if (data) {
          this.categoryForm.enable();
          this.categoryForm.patchValue(data);
          if (this.isViewMode) this.categoryForm.disable();
        }
      },
      error: (err) => console.error('Lỗi API:', err)
    });
  }

  enableEdit() {
    this.isViewMode = false;
    this.categoryForm.enable();
    this.categoryForm.get('category_code')?.disable(); // Mã không cho sửa tay để đảm bảo tính nhất quán
  }

  cancelEdit() {
    const code = this.route.snapshot.params['code'];
    if (this.isEdit) {
      this.isViewMode = true;
      this.categoryForm.disable();
      this.loadCategoryDetail(code);
    } else {
      this.router.navigate(['/admin/categories']);
    }
  }

  onSubmit() {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    Swal.fire({
      title: 'Đang xử lý...',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    // Lấy toàn bộ giá trị kể cả các ô đang disabled (như category_code)
    const finalData = this.categoryForm.getRawValue();
    const code = this.route.snapshot.params['code'];

    const obs$ = this.isEdit
      ? this.categoryService.edit(code, finalData)
      : this.categoryService.add(finalData);

    obs$.subscribe({
      next: (res: any) => {
        Swal.fire({
          icon: 'success',
          title: this.isEdit ? 'Cập nhật thành công!' : 'Thêm mới thành công!',
          text: 'Mã danh mục mới đã được đồng bộ.',
          confirmButtonColor: '#000000',
          timer: 2000
        });

        if (!this.isEdit) {
          const newCode = res.data?.category_code || res.category_code;
          this.router.navigate(['/admin/categories/edit', newCode]);
        } else {
          this.isViewMode = true;
          this.categoryForm.disable();
          // Sau khi lưu xong mã mới, URL GA cũ sẽ chết, phải chuyển sang URL mới (mã mới)
          this.router.navigate(['/admin/categories/edit', finalData.category_code]);
          this.loadCategoryDetail(finalData.category_code);
        }
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Thất bại', confirmButtonColor: '#000000' });
      }
    });
  }
}
