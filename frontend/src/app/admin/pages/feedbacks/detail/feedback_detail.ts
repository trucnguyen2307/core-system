import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { toast } from 'ngx-sonner';
import { AdminFeedbackService } from '../service/feedback.service';

@Component({
  selector: 'app-feedback-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './feedback_detail.html',
})
export class FeedbackDetail {
  private fb = inject(FormBuilder);
  private feedbackService = inject(AdminFeedbackService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  isReply = signal(false);
  feedbackId = signal<number | null>(null);

  private readonly formModelDefaults = {
    rating: 5,
    comment: '',
    order_item_id: null as number | null,
    product_id: null as number | null,
    user_id: '',
    staff_id: '',
    status: false,
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'rating',
      label: 'Rating',
      type: 'number',
      required: !this.isReply(),
      placeholder: '1 - 5',
      hidden: this.isReply(),
    },
    {
      key: 'comment',
      label: 'Comment',
      type: 'textarea',
      required: true,
      placeholder: 'Feedback or staff response content',
    },
    {
      key: 'order_item_id',
      label: 'Order Item ID',
      type: 'number',
      required: true,
      readonly: this.isReply(),
      hidden: this.isReply(),
    },
    {
      key: 'product_id',
      label: 'Product ID',
      type: 'number',
      required: true,
      readonly: this.isReply(),
      hidden: this.isReply(),
    },
    {
      key: 'user_id',
      label: 'User ID',
      type: 'text',
      required: true,
      placeholder: 'Customer UUID',
      readonly: this.isReply(),
      hidden: this.isReply(),
    },
    {
      key: 'staff_id',
      label: 'Staff ID',
      type: 'text',
      placeholder: 'Leave empty for customer feedback',
      hint: 'Set this when the record is a shop/staff response.',
      hidden: this.isReply(),
    },
    {
      key: 'status',
      label: 'Approved',
      type: 'checkbox',
      hidden: this.isReply(),
    },
  ]);

  form = this.fb.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['', [Validators.required]],
    order_item_id: [null as number | null, [Validators.required]],
    product_id: [null as number | null, [Validators.required]],
    user_id: ['', [Validators.required]],
    staff_id: [''],
    status: [false],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    const routePath = this.route.snapshot.routeConfig?.path;

    if (id) {
      this.isReply.set(routePath === 'reply/:id');
      this.isEdit.set(!this.isReply());
      this.feedbackId.set(Number(id));
      this.loadFeedback(Number(id));
    }
  }

  private loadFeedback(id: number) {
    this.loading.set(true);
    this.feedbackService.getById(id).subscribe({
      next: (feedback) => {
        this.form.patchValue({
          rating: this.isReply() ? 5 : feedback.rating || 5,
          comment: this.isReply() ? '' : feedback.comment || '',
          order_item_id: feedback.order_item_id,
          product_id: feedback.product_id,
          user_id: feedback.user_id,
          staff_id: feedback.staff_id || '',
          status: !!feedback.status,
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        toast.error(err?.error?.message || 'Failed to load feedback');
        this.router.navigate(['/admin/feedbacks']);
      },
    });
  }

  onSubmit(payload: any) {
    this.loading.set(true);

    if (this.isReply()) {
      this.feedbackService
        .reply(this.feedbackId()!, {
          comment: payload.comment,
        })
        .subscribe({
          next: () => {
            this.loading.set(false);
            toast.success('Staff response created');
            this.router.navigate(['/admin/feedbacks']);
          },
          error: (err) => {
            this.loading.set(false);
            toast.error(err?.error?.message || 'Failed to reply feedback');
          },
        });
      return;
    }

    const finalPayload = {
      ...payload,
      rating: Number(payload.rating),
      order_item_id: Number(payload.order_item_id),
      product_id: Number(payload.product_id),
      staff_id: payload.staff_id?.trim() || null,
    };

    const request$ = this.isEdit()
      ? this.feedbackService.edit(this.feedbackId()!, finalPayload)
      : this.feedbackService.add(finalPayload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        toast.success(this.isEdit() ? 'Feedback updated' : 'Feedback created');
        this.router.navigate(['/admin/feedbacks']);
      },
      error: (err) => {
        this.loading.set(false);
        toast.error(err?.error?.message || 'Failed to save feedback');
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/feedbacks']);
  }
}
