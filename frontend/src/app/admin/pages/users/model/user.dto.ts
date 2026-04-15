import { AccountStatus } from './user.model';

export interface CreateUserPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  address: string;
  avatar?: string;
  status?: AccountStatus;
}

export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  password?: string;
  phone?: string;
  address?: string;
  avatar?: string;
  status?: AccountStatus;
}
