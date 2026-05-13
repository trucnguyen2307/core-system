import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ReactiveFormsModule, FormGroup, AbstractControl } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { GenericFormField } from './model/generic-form.interface';
import { startWith } from 'rxjs/operators';

@Component({
  selector: 'app-generic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NgIconsModule],
  templateUrl: './generic-form.html',
})
export class GenericFormComponent<TModel extends Record<string, any> = any> {
  private readonly router = inject(Router);

  title = input<string>('');
  subtitle = input<string | null>(null);
  breadcrumbs = input<{ label: string; link?: string }[]>([]);
  fields = input.required<GenericFormField<TModel>[]>();
  form = input.required<FormGroup>();
  loading = input<boolean>(false);
  readonly = input<boolean>(false);
  submitLabel = input<string>('Save');
  hideSubmit = input<boolean>(false);

  submitted = output<TModel>();
  canceled = output<void>();

  previewUrl = signal<string | null>(null);

  private readonly visibleFields = computed(() => this.fields().filter((f) => !f.hidden));
  readonly leftFields = computed(() => this.visibleFields().filter((f) => f.type !== 'image'));
  readonly imageField = computed(() => this.visibleFields().find((f) => f.type === 'image'));

  constructor() {
    effect(() => {
      const form = this.form();
      const fields = this.fields();
      const isGlobalReadonly = this.readonly();

      untracked(() => {
        fields.forEach((field) => {
          const ctrl = form.get(field.key as string);
          if (!ctrl) return;
          const shouldDisable =
            isGlobalReadonly || field.hidden || field.disabled || field.readonly;
          if (shouldDisable && ctrl.enabled) ctrl.disable({ emitEvent: false });
          else if (!shouldDisable && ctrl.disabled) ctrl.enable({ emitEvent: false });
        });
      });
    });

    effect((onCleanup) => {
      const imgKey = this.imageField()?.key;
      if (imgKey) {
        const ctrl = this.form().get(imgKey as string);
        const subscription = ctrl?.valueChanges.pipe(startWith(ctrl.value)).subscribe((val) => {
          if (val && typeof val === 'string') {
            this.previewUrl.set(val);
          } else if (!val) {
            this.previewUrl.set(null);
          }
        });

        onCleanup(() => subscription?.unsubscribe());
      }
    });
  }

  onBack() {
    const bcs = this.breadcrumbs();
    this.canceled.emit();

    if (bcs.length >= 2) {
      const parentLink = bcs[bcs.length - 2].link;
      if (parentLink) {
        this.router.navigate([parentLink]);
        return;
      }
    }
    window.history.back();
  }

  onSubmit() {
    if (this.form().invalid || this.loading()) {
      this.form().markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form().getRawValue() as TModel);
  }

  control(key: any): AbstractControl | null {
    return this.form().get(key as string);
  }

  hasError(key: any): boolean {
    const ctrl = this.control(key);
    return !!ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  errorText(key: any): string {
    const errors = this.control(key)?.errors;
    if (!errors) return '';

    if (errors['required']) return 'This field is required';
    if (errors['email']) return 'Invalid email address';
    if (errors['minlength']) {
      return `Minimum ${errors['minlength'].requiredLength} characters required`;
    }
    if (errors['invalidType']) return 'Only JPG, JPEG, PNG are allowed';
    if (errors['maxSize']) return 'Image size must be less than 4MB';

    return 'Invalid data';
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const imgField = this.imageField();

    if (input.files?.length && imgField) {
      const file = input.files[0];
      const ctrl = this.form().get(imgField.key as string);

      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        ctrl?.setErrors({ invalidType: true });
        ctrl?.markAsTouched();
        input.value = '';
        return;
      }

      const maxSize = 4 * 1024 * 1024;
      if (file.size > maxSize) {
        ctrl?.setErrors({ maxSize: true });
        ctrl?.markAsTouched();
        input.value = '';
        return;
      }

      ctrl?.setErrors(null);
      this.form().patchValue({ [imgField.key]: file });
      ctrl?.markAsDirty();

      const reader = new FileReader();
      reader.onload = () => this.previewUrl.set(reader.result as string);
      reader.readAsDataURL(file);
      input.value = '';
    }
  }

  togglePassword(field: any) {
    field.showPassword = !field.showPassword;
  }

  removeImage() {
    const imgField = this.imageField();
    if (imgField) {
      const ctrl = this.form().get(imgField.key as string);
      ctrl?.setValue(null);
      ctrl?.markAsDirty();
      this.previewUrl.set(null);
    }
  }
}
