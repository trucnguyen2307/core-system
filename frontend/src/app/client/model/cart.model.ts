export interface CartProduct {
  id: number;
  name: string;
  image_url: string | null;
  price: number;
  stock: number;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: number;
  quantity: number;
  price: number;
  product?: CartProduct;
}

export interface Cart {
  id: string;
  user_id: string;
  status: string;
  cart_items: CartItem[];
}

export interface PaymentMethod {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface DeliveryMethod {
  id: number;
  code: string;
  name: string;
  price: number;
  estimated_time: string;
  is_active: boolean;
}

export interface CheckoutPayload {
  shipping_address: string;
  payment_method_id: number;
  delivery_method_id: number;
  receiver_name?: string;
  receiver_phone?: string;
  selected_item_ids?: string[];
}

export interface OrderResult {
  id: string;
  order_code: string;
  status: string;
  total_amount: number;
  delivery_price: number;
  shipping_address: string;
  receiver_name?: string;
  receiver_phone?: string;
  payment_method?: PaymentMethod;
  delivery_method?: DeliveryMethod;
}

export interface CheckoutResponse {
  pending: boolean;
  order?: OrderResult;
  message?: string;
}
