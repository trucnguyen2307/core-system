/**
 * Enum quản lý trạng thái tài khoản
 * Khớp với AccountStatus enum bên NestJS
 */
export enum AccountStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLOCKED = 'blocked',
}

/**
 * Interface cho bảng Roles (Liên kết ManyToOne)
 */
export interface Role {
  id: number;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Interface Staff chính
 * Phản chiếu cấu trúc từ Staff Entity (TypeORM)
 */
export interface Staff {
  id: string;

  email: string;

  password?: string;

  name: string | null;

  status: AccountStatus;

  // Foreign Key
  role_id: number;

  // Relation (ManyToOne)
  role?: Role;

  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  refreshTokens?: any[];
}
