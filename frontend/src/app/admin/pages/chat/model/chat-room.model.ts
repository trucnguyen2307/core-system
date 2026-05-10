import { ChatMessage } from './chat-message.model';

export enum SenderRole {
  CUSTOMER = 'customer',
  STAFF = 'staff',
  ADMIN = 'admin',
}

export enum ChatRoomStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  BLOCK = 'block',
}

export interface ChatPayment {
  id: string;
  amount: number | string;
  status: string;
  transaction_code?: string | null;
  createdAt: Date | string;
}

export interface ChatOrder {
  id: string;
  order_code: string;
  status: string;
  total_amount: number | string;
  shipping_address: string;
  receiver_name: string | null;
  receiver_phone: string | null;
  createdAt: Date | string;
  payments?: ChatPayment[];
}

export interface ChatCustomer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatar: string | null;
  status: string;
  orders?: ChatOrder[];
}

export interface ChatStaff {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
  staffCode?: string;
  type?: string;
}

export interface ChatRoom {
  id: string;
  type: string;

  customerId: string;
  customer?: ChatCustomer;

  orderId: string | null;
  order?: ChatOrder | null;

  assignedStaffId: string | null;
  assignedStaff?: ChatStaff | null;

  status: ChatRoomStatus;
  blocked: boolean;

  messages?: ChatMessage[];

  createdAt: Date | string;
  updatedAt: Date | string;
}
