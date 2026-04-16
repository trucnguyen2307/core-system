export enum OrderItemStatus {
  PENDING = 'PENDING', // Đang chờ xử lý (mặc định khi tạo)
  PROCESSING = 'PROCESSING', // Đang đóng gói/chuẩn bị
  SHIPPED = 'SHIPPED', // Đã giao cho đơn vị vận chuyển
  DELIVERED = 'DELIVERED', // Khách đã nhận hàng
  COMPLETE = 'COMPLETE', // Đã hoàn tất (thường sau khi hết hạn đổi trả)
  CANCELLED = 'CANCELLED', // Đã hủy (trước khi giao)
  REFUND_REQUESTED = 'REFUND_REQUESTED', // Đang yêu cầu trả hàng
  REFUNDED = 'REFUNDED', // Đã hoàn tiền xong
}
