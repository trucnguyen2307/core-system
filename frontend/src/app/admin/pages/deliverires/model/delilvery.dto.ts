import { Delivery } from './delivery.model';

export type CreateDeliveryDto = Omit<Delivery, 'id' | 'createdAt' | 'updatedAt' | 'staff'>;

export type UpdateDeliveryStatusDto = Pick<Delivery, 'status' | 'note'> & {
  timestamp: string | Date;
};
