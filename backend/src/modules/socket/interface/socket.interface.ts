import { Socket } from 'socket.io';

/**
 * Payload for Admin/Staff (Sync with Admin Jwt Strategy)
 */
export interface IAdminSocketPayload {
  id: number;
  staff_code: string;
  type: 'ADMIN';
  email: string;
  name: string;
  role: {
    id: number;
    name: string;
  };
  permissions: {
    code: string;
  }[];
  modules: string[];
}

/**
 * Payload for Client/Customer (Sync with Client AuthService buildPayload)
 */
export interface IUserSocketPayload {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  type: 'USER';
  status: string;
}

/**
 * Extended Socket with type safety
 */
export interface IAuthenticatedSocket extends Socket {
  user: IAdminSocketPayload | IUserSocketPayload;
}
