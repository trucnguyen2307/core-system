import { Delivery } from '@admin/pages/deliverires/model/delivery.model';

export interface DeliveryMethod {
  id: number;
  code: string;
  name: string;
  price: number;
  estimated_time: string;
  is_active: boolean;

  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;

  deliveries?: Delivery[];
}
