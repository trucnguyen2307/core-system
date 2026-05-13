import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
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
  templateUrl: './category_detail.html',
})
export class Detail {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  isViewMode = signal(false);
  categoryId = signal<number | null>(null);

  readonly fields = computed<GenericFormField<any>[]>(() => [
    {
      key: 'image_url',
      label: 'Category Image',
      type: 'image',
    },
    {
      key: 'category_code',
      label: 'Category Code',
      type: 'text',
      disabled: true,
      placeholder: 'Auto-generated code...',
    },
    {
      key: 'name',
      label: 'Category Name',
      type: 'text',
      required: true,
      placeholder: 'Enter category name',
    },
    {
      key: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Enter description',
    },
  ]);

  form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    category_code: [{ value: '', disabled: true }],
    image_url: [''],
    isActive: [true],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];

    this.form.get('name')?.valueChanges.subscribe((name) => {
      if (!this.isViewMode() && name) {
        const formattedName = this.formatName(name);
        this.form.patchValue(
          {
            name: formattedName,
            category_code: this.generateShortCode(formattedName),
          },
          { emitEvent: false },
        );
      }
    });

    if (id) {
      this.isEdit.set(true);
      this.isViewMode.set(true);
      this.categoryId.set(Number(id));
      this.form.disable();
      this.loadCategoryData(Number(id));
    }
  }

  private formatName(text: string): string {
    return text
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  private generateShortCode(text: string): string {
    if (!text) return '';
    return text
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'D')
      .substring(0, 2);
  }

  private loadCategoryData(id: number) {
    this.categoryService.getById(id).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;
        this.form.patchValue(data);
      },
    });
  }

  enableEdit() {
    this.isViewMode.set(false);
    this.form.enable();
    this.form.get('category_code')?.disable();
  }

  onCancel() {
    this.router.navigate(['/admin/categories']);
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
        } else if (typeof value === 'boolean') {
          formData.append(key, value ? '1' : '0');
        } else {
          formData.append(key, String(value));
        }
      });

      body = formData;
    }

    const request$ = this.isEdit()
      ? this.categoryService.edit(this.categoryId()!, body)
      : this.categoryService.add(body);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Category saved successfully', 'success');
        this.router.navigate(['/admin/categories']);
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire('Error', err.error?.message || 'Something went wrong', 'error');
      },
    });
  }
}
