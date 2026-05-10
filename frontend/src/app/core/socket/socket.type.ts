export enum SocketEvents {
  PING = 'PING',
  PONG = 'PONG',
  ORDER_UPDATED = 'ORDER_UPDATED',
  DELIVERY_UPDATED = 'DELIVERY_UPDATED',
  SECURITY_FORCE_LOGOUT = 'SECURITY_FORCE_LOGOUT',
  NEW_DELIVERY = 'NEW_DELIVERY',

  // Chat
  CHAT_ROOM_NEW = 'CHAT_ROOM_NEW',
  CHAT_ROOM_CLAIMED = 'CHAT_ROOM_CLAIMED',
  CHAT_ROOM_UPDATED = 'CHAT_ROOM_UPDATED',
  CHAT_MESSAGE = 'CHAT_MESSAGE',
  CHAT_ERROR = 'CHAT_ERROR',

  USER_PRESENCE_CHANGED = 'USER_PRESENCE_CHANGED',
}

export interface IDeliveryPayload {
  id: number | string;
  order_id: number | string;
  status: string;
  staff_code?: string;
  updatedAt: Date;
}

export interface IOrderPayload {
  order_id: number | string;
  status: string;
  message?: string;
}
