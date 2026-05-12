import { CommonModule } from '@angular/common';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { NgIconsModule } from '@ng-icons/core';
import Swal from 'sweetalert2';
import { ProductService } from '../service/product.service';
import { Product, ProductImage } from '../model/product.model';
import { CategoryService } from '@admin/pages/categories/service/category.service';
import { ProductImageService } from '../service/product-image.service';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import { LibraryImage } from '@admin/pages/library/model/library-image.model';
import { LibraryService } from '@admin/pages/library/service/library.service';

interface PendingProductImage {
  file: File;
  previewUrl: string;
}

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgIconsModule, GenericFormComponent],
  templateUrl: './product_detail.html',
})
export class ProductDetail implements OnDestroy {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private productImageService = inject(ProductImageService);
  private categoryService = inject(CategoryService);
  private libraryService = inject(LibraryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  productId = signal<number | null>(null);

  categories = signal<any[]>([]);
  existingProductImages = signal<ProductImage[]>([]);
  pendingProductImages = signal<PendingProductImage[]>([]);
  libraryImages = signal<LibraryImage[]>([]);
  libraryLoading = signal(false);
  showLibrary = signal(false);
  librarySearch = signal('');
  selectedLibraryFolder = signal('all');

  private readonly formModelDefaults = {
    product_code: '',
    name: '',
    image_url: '',
    description: '',
    price: 0,
    stock: 0,
    category_id: null,
  };

  readonly fields = computed<GenericFormField<any>[]>(() => {
    const categoryOptions = this.categories().map((c) => ({
      label: c.name,
      value: c.id,
    }));

    return [
      {
        key: 'product_code',
        label: 'Product Code',
        type: 'text',
        disabled: true,
      },
      {
        key: 'image_url',
        label: 'Product Image',
        type: 'image',
      },
      {
        key: 'name',
        label: 'Product Name',
        type: 'text',
        required: true,
      },
      {
        key: 'price',
        label: 'Price (USD)',
        type: 'number',
        required: true,
      },
      {
        key: 'stock',
        label: 'Stock',
        type: 'number',
      },
      {
        key: 'category_id',
        label: 'Category',
        type: 'select',
        options: categoryOptions,
        required: true,
      },
      {
        key: 'description',
        label: 'Description',
        type: 'textarea',
      },
    ];
  });

  form = this.fb.group({
    product_code: [{ value: '', disabled: true }],
    image_url: [''],
    name: ['', [Validators.required]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.min(0)]],
    category_id: [null as number | null, [Validators.required]],
  });

  libraryFolders = computed(() => {
    const folders = new Set(this.libraryImages().map((image) => image.folder || 'root'));
    return ['all', ...Array.from(folders).sort()];
  });

  filteredLibraryImages = computed(() => {
    const keyword = this.librarySearch().trim().toLowerCase();
    const folder = this.selectedLibraryFolder();

    return this.libraryImages().filter((image) => {
      const matchesFolder = folder === 'all' || image.folder === folder;
      const matchesKeyword =
        !keyword ||
        image.name.toLowerCase().includes(keyword) ||
        image.path.toLowerCase().includes(keyword);

      return matchesFolder && matchesKeyword;
    });
  });

  constructor() {
    this.loadCategories();

    this.form.get('category_id')?.valueChanges.subscribe((categoryId) => {
      if (!categoryId || this.isEdit()) return;

      this.productService.generateCode(categoryId).subscribe({
        next: (res: any) => {
          this.form.patchValue({
            product_code: res.code,
          });
        },
      });
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit.set(true);
      this.productId.set(Number(id));
      this.loadProductData(Number(id));
      this.loadProductImages(Number(id));
    }
  }

  private loadCategories() {
    this.categoryService.paginate({ page: 1, limit: 100 }).subscribe({
      next: (res: any) => {
        this.categories.set(res.data || []);
      },
    });
  }

  private loadProductData(id: number) {
    this.productService.getById(id).subscribe({
      next: (res: Product) => {
        this.form.patchValue({
          product_code: res.product_code,
          image_url: res.image_url ?? '',
          name: res.name ?? '',
          description: res.description ?? '',
          price: Number(res.price) ?? 0,
          stock: res.stock ?? 0,
          category_id: res.category_id ?? null,
        });
      },
    });
  }

  private loadProductImages(productId: number) {
    this.productImageService.paginate({ page: 1, limit: 100, product_id: productId }).subscribe({
      next: (res) => {
        this.existingProductImages.set(res.data || []);
      },
    });
  }

  onGalleryFilesChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);

    if (!files.length) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 4 * 1024 * 1024;

    const invalidFile = files.find(
      (file) => !allowedTypes.includes(file.type) || file.size > maxSize,
    );

    if (invalidFile) {
      Swal.fire('Error', 'Gallery images must be JPG, JPEG, PNG, WEBP and less than 4MB', 'error');
      input.value = '';
      return;
    }

    const nextImages = files.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    this.pendingProductImages.update((current) => [...current, ...nextImages]);
    input.value = '';
  }

  removePendingImage(index: number) {
    const image = this.pendingProductImages()[index];
    if (image) URL.revokeObjectURL(image.previewUrl);

    this.pendingProductImages.update((current) => current.filter((_, i) => i !== index));
  }

  removeExistingImage(image: ProductImage) {
    Swal.fire({
      title: 'Delete image?',
      text: 'This product gallery image will be removed.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.productImageService.remove(image.id).subscribe({
        next: () => {
          this.existingProductImages.update((current) =>
            current.filter((item) => item.id !== image.id),
          );
          Swal.fire('Deleted', 'Product image removed successfully', 'success');
        },
        error: (err) => {
          Swal.fire('Error', err.error?.message || 'Could not delete image', 'error');
        },
      });
    });
  }

  openLibrary() {
    this.showLibrary.set(true);

    if (this.libraryImages().length > 0 || this.libraryLoading()) return;

    this.libraryLoading.set(true);
    this.libraryService.getAllImages().subscribe({
      next: (res) => {
        this.libraryImages.set(res.data);
        this.libraryLoading.set(false);
      },
      error: () => {
        this.libraryLoading.set(false);
        Swal.fire('Error', 'Could not load image library', 'error');
      },
    });
  }

  closeLibrary() {
    this.showLibrary.set(false);
  }

  selectLibraryImage(image: LibraryImage) {
    const ctrl = this.form.get('image_url');
    ctrl?.setValue(image.url);
    ctrl?.markAsDirty();
    ctrl?.markAsTouched();
    this.closeLibrary();
  }

  onSubmit(payload: any) {
    this.loading.set(true);

    const finalPayload: any = { ...payload };

    Object.keys(finalPayload).forEach((key) => {
      const value = finalPayload[key];
      if (value === null || value === undefined || value === '') {
        delete finalPayload[key];
      }
    });

    const hasFile = Object.values(finalPayload).some((v) => v instanceof File);

    let body: any = finalPayload;

    if (hasFile) {
      const formData = new FormData();

      Object.keys(finalPayload).forEach((key) => {
        const value = finalPayload[key];

        if (value instanceof File) {
          formData.append(key, value);
        } else {
          formData.append(key, String(value));
        }
      });

      body = formData;
    }

    const request$ = this.isEdit()
      ? this.productService.edit(this.productId()!, body)
      : this.productService.add(body);

    request$
      .pipe(
        switchMap((res: any) => {
          const savedProduct = res?.data ?? res;
          const productId = this.productId() ?? savedProduct?.id;
          return this.uploadPendingProductImages(productId);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: () => {
          Swal.fire('Success', 'Product saved successfully', 'success');
          this.router.navigate(['/admin/products']);
        },
        error: (err) => {
          Swal.fire('Error', err.error?.message || 'Something went wrong', 'error');
        },
      });
  }

  private uploadPendingProductImages(productId: number | null | undefined) {
    const images = this.pendingProductImages();

    if (!productId || images.length === 0) {
      return of([]);
    }

    const requests = images.map((image) => {
      const formData = new FormData();
      formData.append('product_id', String(productId));
      formData.append('image_url', image.file);
      return this.productImageService.add(formData);
    });

    return forkJoin(requests);
  }

  onCancel() {
    this.router.navigate(['/admin/products']);
  }

  ngOnDestroy() {
    this.pendingProductImages().forEach((image) => URL.revokeObjectURL(image.previewUrl));
  }
}
