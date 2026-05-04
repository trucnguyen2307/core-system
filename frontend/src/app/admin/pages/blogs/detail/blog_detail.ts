import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import Swal from 'sweetalert2';
import { BlogService } from '../service/blog.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './blog_detail.html',
})
export class BlogDetail {
  private fb = inject(FormBuilder);
  private blogService = inject(BlogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  isViewMode = signal(false);
  blogId = signal<number | null>(null);

  readonly fields = computed<GenericFormField<any>[]>(() => [
    {
      key: 'image_url',
      label: 'Blog Cover Image',
      type: 'image',
    },
    {
      key: 'title',
      label: 'Blog Title',
      type: 'text',
      required: true,
      placeholder: 'Enter blog title',
    },
    {
      key: 'sort',
      label: 'Sort Order',
      type: 'number',
      required: true,
      placeholder: '1',
    },
    {
      key: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Enter blog description',
    },
  ]);

  form = this.fb.group({
    title: ['', [Validators.required]],
    description: [''],
    image_url: [''],
    sort: [1, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];

    if (id) {
      this.isEdit.set(true);
      this.isViewMode.set(true);
      this.blogId.set(Number(id));
      this.form.disable();
      this.loadBlogData(Number(id));
    }
  }

  private loadBlogData(id: number) {
    this.blogService.getById(id).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;
        this.form.patchValue({
          title: data.title ?? '',
          description: data.description ?? '',
          image_url: this.getImageUrl(data.image_url),
          sort: data.sort ?? 1,
        });
      },
    });
  }

  enableEdit() {
    this.isViewMode.set(false);
    this.form.enable();
  }

  onCancel() {
    this.router.navigate(['/admin/blogs']);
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

    if (finalPayload.sort !== undefined) {
      finalPayload.sort = Number(finalPayload.sort);
    }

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
      ? this.blogService.edit(this.blogId()!, body)
      : this.blogService.add(body);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Blog saved successfully', 'success');
        this.router.navigate(['/admin/blogs']);
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire('Error', err.error?.message || 'Something went wrong', 'error');
      },
    });
  }

  private getImageUrl(imageUrl: string | null | undefined): string {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) {
      return imageUrl;
    }
    if (imageUrl.startsWith('uploads/')) {
      return `${environment.apiSocket}/${imageUrl}`;
    }
    return `/${imageUrl}`;
  }
}
