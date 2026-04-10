import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { ProductService } from '../service/product.service';
import { CategoryService } from '../../categories/service/category.service';
import { Product } from '../model/product.model';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgIconsModule],
  templateUrl: './detail.html',
})
export class Detail implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public productForm: FormGroup;
  public isEdit = false;
  public isViewMode = false; // Biến điều khiển chế độ xem/sửa
  public categories = signal<any[]>([]);

  constructor() {
    this.productForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      category_id: [null, [Validators.required]],
      product_code: [{ value: '', disabled: true }],
      isActive: [true]
    });
  }

  ngOnInit() {
  this.loadCategories();

  const code = this.route.snapshot.params['code'];
  if (code) {
    this.isEdit = true;
    this.isViewMode = true;
    this.loadProductDetail(code);
  }

  // --- THÊM ĐOẠN NÀY ĐỂ NHẢY MÃ GỢI Ý ---
  this.productForm.get('category_id')?.valueChanges.subscribe(catId => {
    // Chỉ nhảy mã gợi ý khi tạo mới, không nhảy khi đang Edit
    if (!this.isEdit && catId) {
      const selectedCat = this.categories().find(c => c.id == catId);
      if (selectedCat) {
        // Gán mã tạm thời để User biết sản phẩm thuộc nhóm nào
        this.productForm.get('product_code')?.setValue(`${selectedCat.category_code}0000X`);
      }
    } else if (!this.isEdit && !catId) {
      this.productForm.get('product_code')?.setValue('');
    }
  });
}
  loadCategories() {
    this.categoryService.getAll().subscribe(res => {
      this.categories.set(res.data || res);
    });
  }// Chỉ thay đổi hàm loadProductDetail và onSubmit để tối ưu hơn
private loadProductDetail(code: string) {
  this.productService.getByCode(code).subscribe({
    next: (res: any) => {
      // Log ra để xem dữ liệu có về tới đây chưa
      console.log('Dữ liệu sản phẩm:', res);

      // Backend của bạn thường bọc trong .data
      const product = res.data ? res.data : res;

      if (product) {
        // Tạm thời mở khóa hết để patch dữ liệu cho ăn chắc
        this.productForm.enable();

        this.productForm.patchValue({
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          product_code: product.product_code,
          isActive: product.isActive,
          category_id: product.category ? product.category.id : product.category_id
        });

        // Sau khi đã có dữ liệu, nếu là View Mode thì mới khóa lại
        if (this.isViewMode) {
          this.productForm.disable();
        }
      }
    },
    error: (err) => {
      console.error('Lỗi 403: Bạn không có quyền xem sản phẩm này hoặc sai đường dẫn API');
    }
  });
}

  // Hàm kích hoạt chế độ sửa
  enableEdit() {
    this.isViewMode = false;
    this.productForm.enable();
    this.productForm.get('product_code')?.disable(); // Mã GA-ID luôn luôn khóa
  }

  // Hàm hủy sửa (quay về chế độ xem)
  cancelEdit() {
    if (this.isEdit) {
      this.isViewMode = true;
      this.productForm.disable();
      // Load lại dữ liệu gốc để reset form
      this.loadProductDetail(this.route.snapshot.params['code']);
    } else {
      this.router.navigate(['/admin/products']);
    }
  }
onSubmit() {
  if (this.productForm.invalid) {
    this.productForm.markAllAsTouched();
    return;
  }

  const payload = this.productForm.getRawValue();
 const finalData = {
    name: payload.name,
    description: payload.description,
    price: Number(payload.price),
    stock: Number(payload.stock),
    isActive: payload.isActive,
    // Lấy từ category_id của Form và gán vào categoryId cho đúng DTO của NestJS
    categoryId: Number(payload.category_id)
  };

  console.log('Dữ liệu thực tế gửi đi:', finalData); // Log cái này để kiểm tra xem có còn null không

  const code = this.route.snapshot.params['code'];
  // Hiển thị loading khi đang xử lý
  Swal.fire({
    title: 'Đang xử lý...',
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  const obs$ = this.isEdit
    ? this.productService.edit(code, finalData)
    : this.productService.add(finalData);

  obs$.subscribe({
   // Trong detail.ts -> hàm onSubmit()
next: (res: any) => {
  console.log('--- PHẢN HỒI TỪ SERVER ---', res); // THÊM DÒNG NÀY

  if (!res) {
    console.error('Backend trả về dữ liệu rỗng!');
    // Thử dùng phương án dự phòng nếu res rỗng nhưng thực tế có lưu
    // this.router.navigate(['/admin/products']);
    return;
  }

  Swal.fire({
    icon: 'success',
    title: this.isEdit ? 'Cập nhật thành công!' : 'Thêm mới thành công!',
    text: 'Dữ liệu đã được lưu vào hệ thống.',
    confirmButtonColor: '#000000',
    timer: 2000,
    timerProgressBar: true
  });

  if (!this.isEdit) {
    // 2. Kiểm tra an toàn để lấy product_code
    // Thêm dấu ? để nếu res.data không có thì cũng không bị sập (crash) app
    const newCode = res?.data?.product_code || res?.product_code;

    if (newCode) {
      this.router.navigate(['/admin/products/edit', newCode]);
    } else {
      // Nếu không lấy được mã, quay về danh sách
      this.router.navigate(['/admin/products']);
    }
    return;
  }

  this.isViewMode = true;
  this.productForm.disable();
  this.loadProductDetail(code);
},
    error: (err) => {
      Swal.fire({
        icon: 'error',
        title: 'Thất bại',
        text: 'Không thể lưu thay đổi. Vui lòng kiểm tra lại quyền truy cập!',
        confirmButtonColor: '#000000'
      });
    }
  });
}
}
