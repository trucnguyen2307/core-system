import { AccountStatus } from './staff.model';

export enum AccountType {
  STAFF = 'staff',
  SHIPPER = 'shipper',
}

export interface CreateStaffPayload {
  staff_code: string;
  name: string;
  email: string;
  type: AccountType;
  password: string;
  role_id: number;
  status?: AccountStatus;
}

export interface UpdateStaffPayload {
  staff_code: string;
  name?: string;
  email?: string;
  password?: string;
  type: AccountType;
  role_id?: number;
  status?: AccountStatus;
}
