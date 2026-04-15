export enum AccountStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  PENDING = 'pending',
}

export interface User {
  id: string;
  fullName: string;
  avatar?: string;
  email: string;
  phone?: string;
  address: string;
  password: string;
  confirmPassword: string;
  currentPassword: string;
  status: AccountStatus;
  emailVerifiedAt?: Date | string;
  lastLoginAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string | null;
}
