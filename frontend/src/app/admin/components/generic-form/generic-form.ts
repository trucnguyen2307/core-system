import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, untracked } from '@angular/core';
import { ReactiveFormsModule, FormGroup, AbstractControl } from '@angular/forms';
import { GenericFormField } from './model/generic-form.interface';

@Component({
  selector: 'app-generic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './generic-form.html',
})
export class GenericFormComponent<TModel extends Record<string, any> = any> {
  title = input<string>('');
  fields = input.required<GenericFormField<TModel>[]>();
  form = input.required<FormGroup>();

  submitLabel = input<string>('Lưu');
  cancelLabel = input<string>('Hủy');
  showCancel = input<boolean>(false);

  loading = input<boolean>(false);
  readonly = input<boolean>(false);

  submitted = output<TModel>();
  canceled = output<void>();

  readonly visibleFields = computed(() => this.fields().filter((f) => !f.hidden));

  constructor() {
    effect(() => {
      const form = this.form();
      const fields = this.fields();
      const readOnly = this.readonly();

      untracked(() => {
        for (const field of fields) {
          const ctrl = form.get(field.key);
          if (!ctrl) continue;

          const shouldDisable = readOnly || !!field.disabled;
          if (shouldDisable && ctrl.enabled) {
            ctrl.disable({ emitEvent: false });
          } else if (!shouldDisable && ctrl.disabled) {
            ctrl.enable({ emitEvent: false });
          }
        }
      });
    });
  }

  control(key: string): AbstractControl | null {
    return this.form().get(key);
  }

  hasError(key: string): boolean {
    const ctrl = this.control(key);
    return !!ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  errorText(key: string): string {
    const ctrl = this.control(key);
    if (!ctrl || !ctrl.errors) return '';

    if (ctrl.errors['required']) return 'Trường này là bắt buộc';
    if (ctrl.errors['email']) return 'Email không hợp lệ';
    if (ctrl.errors['minlength']) return `Tối thiểu ${ctrl.errors['minlength'].requiredLength} ký tự`;
    if (ctrl.errors['maxlength']) return `Tối đa ${ctrl.errors['maxlength'].requiredLength} ký tự`;
    if (ctrl.errors['min']) return `Giá trị tối thiểu là ${ctrl.errors['min'].min}`;
    if (ctrl.errors['max']) return `Giá trị tối đa là ${ctrl.errors['max'].max}`;

    return 'Giá trị không hợp lệ';
  }

  onSubmit() {
    if (this.readonly() || this.loading()) return;

    const form = this.form();
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    this.submitted.emit(form.getRawValue() as TModel);
  }

  onCancel() {
    if (this.loading()) return;
    this.canceled.emit();
  }

  autocompleteFor(field: GenericFormField<TModel>): string | null {
    if (field.autocomplete) return field.autocomplete;
    if (field.type === 'email') return 'email';
    if (field.type === 'password') return 'new-password';
    return null;
  }
}
