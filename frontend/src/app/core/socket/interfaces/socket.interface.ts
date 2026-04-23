import { Socket } from 'socket.io';

export interface ISocketUser {
  id: number;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  staff_code?: string;
  type: 'ADMIN' | 'USER';
}

export interface IAuthenticatedSocket extends Socket {
  user: ISocketUser;
}

