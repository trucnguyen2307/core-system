import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { ReactiveFormsModule, FormGroup, AbstractControl } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { GenericFormField } from './model/generic-form.interface';

@Component({
  selector: 'app-generic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './generic-form.html',
})
export class GenericFormComponent<TModel extends Record<string, any> = any> {
  // --- Signal Inputs ---
  title = input<string>('');
  subtitle = input<string | null>(null);
  breadcrumbs = input<{ label: string; link?: string }[]>([]);
  fields = input.required<GenericFormField<TModel>[]>();
  form = input.required<FormGroup>();
  loading = input<boolean>(false);
  readonly = input<boolean>(false);
  submitLabel = input<string>('Lưu dữ liệu');

  // --- Outputs ---
  submitted = output<TModel>();
  canceled = output<void>();

  // --- State ---
  previewUrl = signal<string | null>(null);

  // --- Computed Views ---
  private readonly visibleFields = computed(() => this.fields().filter((f) => !f.hidden));

  /** Cột trái: Các trường dọc */
  readonly leftFields = computed(() => this.visibleFields().filter((f) => f.type !== 'image'));

  /** Cột phải: Trường ảnh */
  readonly imageField = computed(() => this.visibleFields().find((f) => f.type === 'image'));

  constructor() {
    // 1. Tự động đồng bộ trạng thái Readonly/Disabled
    effect(() => {
      const form = this.form();
      const fields = this.fields();
      const isGlobalReadonly = this.readonly();

      untracked(() => {
        fields.forEach((field) => {
          const ctrl = form.get(field.key);
          if (!ctrl) return;
          const shouldDisable = isGlobalReadonly || field.disabled || field.readonly;
          if (shouldDisable && ctrl.enabled) ctrl.disable({ emitEvent: false });
          else if (!shouldDisable && ctrl.disabled) ctrl.enable({ emitEvent: false });
        });
      });
    });

    // 2. Load ảnh preview ban đầu (Edit mode)
    effect(() => {
      const imgKey = this.imageField()?.key;
      if (imgKey) {
        const val = this.form().get(imgKey)?.value;
        if (val && typeof val === 'string') untracked(() => this.previewUrl.set(val));
      }
    });
  }

  // --- Logic Helpers ---
  control(key: string): AbstractControl | null {
    return this.form().get(key);
  }

  hasError(key: string): boolean {
    const ctrl = this.control(key);
    return !!ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  errorText(key: string): string {
    const errors = this.control(key)?.errors;
    if (!errors) return '';
    if (errors['required']) return 'Trường này là bắt buộc';
    if (errors['email']) return 'Email không hợp lệ';
    if (errors['minlength']) return `Tối thiểu ${errors['minlength'].requiredLength} ký tự`;
    return 'Dữ liệu không hợp lệ';
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length && this.imageField()) {
      const file = input.files[0];
      this.form().patchValue({ [this.imageField()!.key]: file });
      this.form().get(this.imageField()!.key)?.markAsDirty();

      const reader = new FileReader();
      reader.onload = () => this.previewUrl.set(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  togglePassword(field: GenericFormField) {
    field.showPassword = !field.showPassword;
  }

  autocompleteFor(field: GenericFormField<TModel>): string | null {
    if (field.autocomplete) return field.autocomplete;
    if (field.type === 'email') return 'email';
    if (field.type === 'password') return 'new-password';
    return null;
  }

  onSubmit() {
    if (this.form().invalid || this.loading()) {
      this.form().markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form().getRawValue() as TModel);
  }
}
