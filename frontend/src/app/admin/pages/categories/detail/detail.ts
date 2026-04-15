import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal,ChangeDetectorRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { CategoryService } from '../service/category.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './detail.html',
})
export class Detail {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
private cdr = inject(ChangeDetectorRef);
  loading = signal(false);
  isEdit = signal(false);
  isViewMode = signal(false);
  categoryCode = signal<string | null>(null);
  imagePreview = signal<string | null>(null); // Signal cho ảnh

  private readonly formModelDefaults = {
    name: '',
    description: '',
    category_code: '',
    image_url: '',
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'category_code',
      label: 'Mã định danh',
      type: 'text',
      placeholder: 'Mã tự động...',
    },
    {
      key: 'name',
      label: 'Tên danh mục',
      type: 'text',
      required: true,
      placeholder: 'Ví dụ: Nước hoa Nam',
    },
    {
      key: 'description',
      label: 'Mô tả chi tiết',
      type: 'textarea',
      placeholder: 'Nhập mô tả...',
    },
  ]);

  form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    category_code: [{ value: '', disabled: true }],
    image_url: [''], // Thêm field image_url
    isActive: [true],
  });

  constructor() {
    const code = this.route.snapshot.params['code'];
    if (code) {
      this.isEdit.set(true);
      this.isViewMode.set(true);
      this.categoryCode.set(code);
      this.form.disable();
      this.loadCategoryData(code);
    }

    this.form.get('name')?.valueChanges.subscribe((name) => {
      if (!this.isViewMode() && name) {
        const formattedName = name.split(' ').map((w: any) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        this.form.get('name')?.patchValue(formattedName, { emitEvent: false });
        const shortCode = this.generateShortCode(formattedName);
        this.form.get('category_code')?.patchValue(shortCode, { emitEvent: false });
      }
    });
  }

  // 2. Cập nhật hàm upload ảnh
onFileSelected(event: any) {
  const file: File = event.target.files[0];
  if (file) {
    // Hiển thị tạm thời (Base64)
    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(reader.result as string);
    reader.readAsDataURL(file);

    this.categoryService.uploadImage(file, 'category').subscribe({
      next: (res: any) => {
        // Lưu url server trả về vào form
        this.form.patchValue({ image_url: res.url });

        // Xóa preview tạm thời để dùng URL thật từ server
        this.imagePreview.set(null);
        console.log('Upload thành công:', res.url);
      },
      error: () => Swal.fire('Lỗi', 'Không thể upload ảnh', 'error')
    });
  }
}
  private generateShortCode(text: string): string {
    if (!text) return '';
    return text.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').substring(0, 2);
  }
private loadCategoryData(code: string) {
    this.categoryService.getByCode(code).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;

        // Cập nhật giá trị form
        this.form.patchValue(data);
        this.imagePreview.set(null);

        // Ép Angular cập nhật lại View ngay lập tức để đồng bộ giá trị src của ảnh
        this.cdr.detectChanges();
      },
    });
}

  enableEdit() {
    this.isViewMode.set(false);
    this.form.enable();
    this.form.get('category_code')?.disable();
  }

  onCancel() {
    if (this.isEdit() && !this.isViewMode()) {
      this.isViewMode.set(true);
      this.form.disable();
      this.loadCategoryData(this.categoryCode()!);
    } else {
      this.router.navigate(['/admin/categories']);
    }
  }

  onSubmit(payload: any) {
    this.loading.set(true);
    const finalData = { ...this.form.getRawValue(), ...payload };

    // Thêm dấu + để ép kiểu string | null sang number
const request$ = this.isEdit()
  ? this.categoryService.editByCode(this.categoryCode()!, finalData)
  : this.categoryService.add(finalData);
    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Thành công', 'Danh mục đã được lưu', 'success');
        this.router.navigate(['/admin/categories']);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Lỗi', 'Không thể lưu', 'error');
      }
    });
  }
}
