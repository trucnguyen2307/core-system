import { PaginationMeta } from '@models/pagination-model';

export interface TableColumn<T = any> {
  key: keyof T | string;
  label: string;
  type:
    | 'text'
    | 'badge'
    | 'action'
    | 'image'
    | 'images'
    | 'custom'
    | 'info'
    | 'status'
    | 'sort'
    | 'timeline';
  align?: 'left' | 'center' | 'right';

  actionGuard?: (item: T) => boolean;
  value?: (row: T) => unknown;
  link?: (row: T) => string | any[] | null | undefined;
  queryParams?: (row: T) => Record<string, any> | null | undefined;

  statusConfig?: TableStatusConfig[];
  timelineConfig?: TableTimelineConfig[];

  actionConfig?: {
    accept?: {
      disabled?: boolean | ((row: T) => boolean);
    };
    cancel?: {
      disabled?: boolean | ((row: T) => boolean);
    };
  };

  sortKey?: string;
  minSort?: number;
}

export interface TableActionEvent<T = any> {
  action: 'edit' | 'delete' | 'add' | 'block' | 'sort' | 'accept' | 'cancel' | 'reply' | 'toggle';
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

export interface TableStatusConfig {
  value: string | number | boolean;
  label: string;
  class?: string;
}

export interface TableTimelineConfig {
  key: string;
  label: string;
  color?: string;
  barColor?: string;
  /** collapse: ẩn các dòng khác, full bar với barColor. expand: hiện tất cả, full bar với barColor. */
  terminalMode?: 'collapse' | 'expand';
}
