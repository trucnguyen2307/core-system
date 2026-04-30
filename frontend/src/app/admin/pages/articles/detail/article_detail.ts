import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import Swal from 'sweetalert2';
import { ArticleService } from '../service/article.service';
import { ArticleType } from '../model/article.model';

@Component({
  selector: 'app_article_detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './article_detail.html',
})
export class ArticleDetail {
  private fb = inject(FormBuilder);
  private articleService = inject(ArticleService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  isViewMode = signal(false);
  articleId = signal<number | null>(null);

  readonly fields = computed<GenericFormField<any>[]>(() => [
    {
      key: 'image',
      label: 'Article Cover Image',
      type: 'image',
    },
    {
      key: 'name',
      label: 'Article Title',
      type: 'text',
      required: true,
      placeholder: 'Enter article title',
    },
    {
      key: 'type',
      label: 'Article Type',
      type: 'select',
      required: true,
      options: [
        { label: 'About Us', value: ArticleType.ABOUT },
        { label: 'Introduce', value: ArticleType.INTRODUCE },
        { label: 'Timeline', value: ArticleType.TIMELINE },
      ],
    },
    {
      key: 'description',
      label: 'Content / Description',
      type: 'textarea',
      placeholder: 'Enter article content',
    },
  ]);

  form = this.fb.group({
    name: ['', [Validators.required]],
    type: [ArticleType.ABOUT, [Validators.required]],
    description: [''],
    image: [''],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    this.form.get('name')?.valueChanges.subscribe((name) => {
      if (!this.isViewMode() && name) {
        const formattedName = this.formatName(name);
        if (name !== formattedName) {
          this.form.patchValue({ name: formattedName }, { emitEvent: false });
        }
      }
    });

    if (id) {
      this.isEdit.set(true);
      this.isViewMode.set(true);
      this.articleId.set(Number(id));
      this.form.disable();
      this.loadArticleData(Number(id));
    }
  }

  private formatName(text: string): string {
    return text
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  private loadArticleData(id: number) {
    this.articleService.getById(id).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;
        this.form.patchValue(data);
      },
    });
  }

  enableEdit() {
    this.isViewMode.set(false);
    this.form.enable();
  }

  onCancel() {
    this.router.navigate(['/admin/articles']);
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
      ? this.articleService.edit(this.articleId()!, body)
      : this.articleService.add(body);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Article saved successfully', 'success');
        this.router.navigate(['/admin/articles']);
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire('Error', err.error?.message || 'Something went wrong', 'error');
      },
    });
  }
}
