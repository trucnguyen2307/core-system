import { Permission } from '@admin/pages/permissions/model/permission.model';

export interface Role {
  id: number;
  sort: number;
  name: string;
  description?: string | null;
  permissions?: Permission[];
}
