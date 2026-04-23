export enum SocketEvents {
  PING = 'PING',
  PONG = 'PONG',
  ORDER_UPDATED = 'ORDER_UPDATED',
  DELIVERY_UPDATED = 'DELIVERY_UPDATED',
  SECURITY_FORCE_LOGOUT = 'SECURITY_FORCE_LOGOUT',
  NEW_DELIVERY = 'NEW_DELIVERY',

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
