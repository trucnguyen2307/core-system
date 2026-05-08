export interface PaymentMethod {
  id: number;
  sort: number;

  code: string;
  name: string;
  is_active: boolean;

  createdAt: string | Date;
  updatedAt: string | Date;
}
