import { AccountStatus } from './staff.model';

export interface CreateStaffPayload {
  name: string;
  email: string;
  password: string;
  role_id: number;
  status?: AccountStatus;
}

export interface UpdateStaffPayload {
  name?: string;
  email?: string;
  password?: string;
  role_id?: number;
  status?: AccountStatus;
}
