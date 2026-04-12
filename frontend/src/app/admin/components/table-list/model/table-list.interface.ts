import { PaginationMeta } from '@models/pagination-model';

export interface TableColumn<T = any> {
  key: keyof T | string;
  label: string;
  type?: 'text' | 'badge' | 'action' | 'image' | 'custom' | 'info' | 'status';
  align?: 'left' | 'center' | 'right';
  value?: (row: T) => unknown;
}

export interface TableActionEvent<T = any> {
  action: 'edit' | 'delete' | 'add';
  item?: T;
}

export type TablePaginationMeta = PaginationMeta;

export interface TablePaginationChangeEvent {
  page: number;
  limit: number;
}

export interface TableConfig {
  hasCheckbox?: boolean;
  rowHoverEffect?: boolean;
  glassMode?: boolean;
}
