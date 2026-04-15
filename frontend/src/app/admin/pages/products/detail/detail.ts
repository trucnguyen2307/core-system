import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { ProductService } from '../service/product.service';
import { CategoryService } from '../../categories/service/category.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './detail.html',
})
export class ProductDetail {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  categories = signal<any[]>([]);
  isEdit = signal(false);
  isViewMode = signal(false);
  productCode = signal<string | null>(null);

  // Model mặc định cho Form
  private readonly formModelDefaults = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category_id: null as number | null,
    image_url: '' as string | null,
  };

  // Cấu hình Fields giống hệt cách làm bên Staff
  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'name',
      label: 'Tên sản phẩm',
      type: 'text',
      required: true,
      placeholder: 'Ví dụ: Nước hoa Éternelle No.5',
    },
    {
      key: 'description',
      label: 'Mô tả sản phẩm',
      type: 'textarea', // Giả định GenericForm hỗ trợ textarea
      placeholder: 'Nhập thông tin chi tiết...',
    },
    {
      key: 'category_id',
      label: 'Danh mục',
      type: 'select',
      required: true,
      options: [
        { label: '-- Chọn phân loại --', value: null },
        ...this.categories().map((c) => ({ label: c.name, value: c.id })),
      ],
    },
    {
      key: 'price',
      label: 'Giá (₫)',
      type: 'number',
      required: true,
    },
    {
      key: 'stock',
      label: 'Số lượng tồn kho',
      type: 'number',
      required: true,
    },
  ]);

  form = this.fb.group({
    image_url: [''],
    name: ['', [Validators.required]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    category_id: [null as number | null, [Validators.required]],
    isActive: [true],
  });

  constructor() {
    this.loadCategories();

    const code = this.route.snapshot.params['code'];
    if (code) {
      this.isEdit.set(true);
      this.isViewMode.set(true);
      this.productCode.set(code);
      this.form.disable();
      this.loadProductData(code);
    }
  }

  private loadCategories() {
    this.categoryService.getAll().subscribe((res: any) => {
      // Ép kiểu any để linh hoạt với cấu trúc wrapper
      const data = res.data ? res.data : res;
      this.categories.set(data);
    });
  }

  private loadProductData(code: string) {
    this.productService.getByCode(code).subscribe({
      next: (res: any) => {
        const product = res.data ?? res;
        this.imagePreview.set(null); // Reset preview
        this.form.patchValue({
          image_url: product.image_url,
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          isActive: product.isActive,
          category_id: product.category?.id ?? product.category_id,
        });
      },
    });
  }

  enableEdit() {
    this.isViewMode.set(false);
    this.form.enable();
  }

  onSubmit(payload: any) {
    this.loading.set(true);

    // Chuẩn hóa dữ liệu cho NestJS DTO (categoryId thay vì category_id)
    const finalData = {
      ...payload,
      image_url: payload.image_url,
      price: Number(payload.price),
      stock: Number(payload.stock),
      categoryId: Number(payload.category_id),
    };

    //  const request$ = this.isEdit()
    // ? this.productService.editByCode(this.productCode()!, finalData) // Chuyển code sang số nếu cần
    // : this.productService.add(finalData);
    //   request$.subscribe({
    //     next: (res: any) => {
    //       this.loading.set(false);
    //       Swal.fire('Thành công', 'Dữ liệu sản phẩm đã được lưu', 'success');
    //       this.router.navigate(['/admin/products']);
    //     },
    //     error: () => {
    //       this.loading.set(false);
    //       Swal.fire('Thất bại', 'Không thể lưu sản phẩm', 'error');
    //     },
    //   });
  }

  onCancel() {
    if (this.isEdit() && !this.isViewMode()) {
      this.isViewMode.set(true);
      this.form.disable();
      // (Tùy chọn) Gọi lại loadProductData để reset dữ liệu cũ nếu người dùng đã lỡ nhập lung tung
      this.loadProductData(this.productCode()!);
    } else {
      this.router.navigate(['/admin/products']);
    }
  }
  imagePreview = signal<string | null>(null); // Khai báo cái này ở trên đầu class
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Truyền thêm chữ 'product' vào đây nè ní
      // this.productService.uploadImage(file, 'product').subscribe({
      //   next: (res: any) => {
      //     this.form.patchValue({ image_url: res.url });
      //     // Swal thông báo nhẹ cái cho người dùng an tâm
      //     console.log('Upload thành công vào folder product:', res.url);
      //   },
      //   error: () => {
      //     Swal.fire('Lỗi', 'Không thể upload ảnh', 'error');
      //   }
      // });
    }
  }
}
