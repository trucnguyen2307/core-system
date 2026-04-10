export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'badge' | 'action' | 'image' | 'custom' | 'info' | 'status';
  align?: 'left' | 'center' | 'right';
}

export interface TableActionEvent {
  action: 'edit' | 'delete' | 'add';
  item?: any;
}

export interface TableConfig {
  hasCheckbox?: boolean;
  rowHoverEffect?: boolean;
  glassMode?: boolean;
}
