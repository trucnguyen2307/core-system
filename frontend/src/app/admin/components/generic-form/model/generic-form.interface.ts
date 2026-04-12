import { ValidatorFn } from '@angular/forms';

export type GenericFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'password'
  | 'number'
  | 'select'
  | 'checkbox'
  | 'date';

export interface GenericSelectOption<TValue = string | number | null> {
  label: string;
  value: TValue;
  disabled?: boolean;
}

export interface GenericFormField<TModel extends Record<string, any> = any> {
  key: keyof TModel & string;
  label: string;
  type: GenericFieldType;

  placeholder?: string;
  hint?: string;
  autocomplete?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  hidden?: boolean;

  validators?: ValidatorFn[];

  options?: GenericSelectOption[];

  /**
   * Tailwind/CSS classes applied to the field wrapper (layout control).
   * Example: 'md:col-span-2'
   */
  className?: string;
}
