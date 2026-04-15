export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  BLOCKED = 'BLOCKED',
}

export interface User {
  id: string;
  fullName: string;
  avatar: string | null;
  email: string;
  status: AccountStatus;
  phone: string | null;
  address: string;
  emailVerifiedAt?: Date;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
