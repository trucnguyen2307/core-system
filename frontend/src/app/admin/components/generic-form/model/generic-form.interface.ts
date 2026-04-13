import { ValidatorFn } from '@angular/forms';

export type GenericFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'password'
  | 'number'
  | 'select'
  | 'checkbox'
  | 'image'
  | 'date'
  | 'range'
  | 'tel';

export interface GenericSelectOption {
  label: string;
  value: any;
  disabled?: boolean;
}

export interface GenericFormField<TModel extends Record<string, any> = any> {
  /** Key phải khớp với key trong FormModel và FormGroup */
  key: keyof TModel & string;
  label: string;
  type: GenericFieldType;

  // --- Thuộc tính hiển thị ---
  placeholder?: string;
  hint?: string;
  /** Fix lỗi: Property 'autocomplete' does not exist */
  autocomplete?: string;

  // --- Trạng thái Control ---
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  hidden?: boolean;

  // --- Cấu hình cho Select ---
  options?: GenericSelectOption[];

  // --- Cấu hình cho Password ---
  /** Cho phép hiện nút toggle mắt để xem mật khẩu */
  showPasswordToggle?: boolean;
  /** Thuộc tính nội bộ để lưu trạng thái ẩn hiện, fix lỗi ngtsc(2339) */
  showPassword?: boolean;

  // --- Cấu hình cho Layout & Logic ---
  validators?: ValidatorFn[];
  /** Class Tailwind tùy chỉnh cho wrapper của field */
  className?: string;
}
