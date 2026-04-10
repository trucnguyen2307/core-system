export enum OrderStatus {
  PENDING = 'PENDING', // Chờ xử lý
  PROCESSING = 'PROCESSING', // Đang chuẩn bị hàng
  SHIPPED = 'SHIPPED', // Đang giao
  DELIVERED = 'DELIVERED', // Đã giao
  CANCELLED = 'CANCELLED', // Đã hủy
}
