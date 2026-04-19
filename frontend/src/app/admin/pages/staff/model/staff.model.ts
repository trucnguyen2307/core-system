export enum AccountStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  PENDING = 'pending',
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Staff {
  id: string;
  email: string;
  staffCode: string;
  name: string | null;
  sort: number;
  type: string | null;
  password: string;
  confirmPassword: string;
  currentPassword: string;
  status: AccountStatus;
  role_id: number;
  role?: Role;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  refreshTokens?: any[];
}
