import { PaginationMeta } from '@models/pagination-model';

export interface TableColumn<T = any> {
  key: keyof T | string;
  label: string;
  type: 'text' | 'badge' | 'action' | 'image' | 'custom' | 'info' | 'status' | 'sort';
  align?: 'left' | 'center' | 'right';

  actionGuard?: (item: T) => boolean;
  value?: (row: T) => unknown;

  sortKey?: string;
  minSort?: number;
}

export interface TableActionEvent<T = any> {
  action: 'edit' | 'delete' | 'add' | 'block' | 'sort' | 'accept' | 'cancel';
  item?: T;
  value?: number;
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

export interface TableFilterOption {
  key: string;
  label: string;
  options: { label: string; value: any }[];
}
