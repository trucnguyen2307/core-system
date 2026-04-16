export enum OrderRefundStatus {
  PENDING = 'PENDING', // Khách vừa gửi yêu cầu, chờ Admin xem
  PROCESSING = 'PROCESSING', // Admin đang kiểm tra hàng trả về
  APPROVED = 'APPROVED', // Chấp nhận hoàn tiền
  REJECTED = 'REJECTED', // Từ chối (ví dụ: hàng hỏng do khách, không đúng lý do)
  COMPLETED = 'COMPLETED', // Tiền đã về tài khoản khách
}
