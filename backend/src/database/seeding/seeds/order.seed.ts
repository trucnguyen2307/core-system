import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';

@Injectable()
export class OrderSeed {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Staff)
    private readonly staffRepo: Repository<Staff>,
  ) {}

  async run(): Promise<void> {
    // 1. Kiểm tra xem đã có data chưa, nếu có rồi thì bỏ qua
    const count = await this.orderRepo.count();
    if (count > 0) return;

    // 2. Tìm một nhân viên (Staff) có sẵn từ StaffSeed để gán cho đơn hàng (có thể null nếu không tìm thấy)
    const staff = await this.staffRepo.findOne({
      where: { email: 'staff1@gmail.com' },
    });
    const staffId = staff ? staff.id : null;

    // Giả lập một user_id (Vì hệ thống chưa có UserSeed, ta dùng một UUID hợp lệ)
    const dummyUserId = '123e4567-e89b-12d3-a456-426614174000';

    const ordersToInsert: Partial<Order>[] = [];

    // 3. Tạo 5 đơn hàng mẫu
    for (let i = 1; i <= 5; i++) {
      // Đổi qua lại giữa các loại giao hàng để test
      const deliveryType =
        i % 2 === 0 ? DeliveryType.EXPRESS : DeliveryType.STANDARD;

      // Giả lập ID sản phẩm (7 chữ số)
      const dummyProductId = `100000${i}`;

      // Sinh 8 số ngẫu nhiên cho mã đơn hàng
      const randomOrderNum = Math.floor(
        10000000 + Math.random() * 90000000,
      ).toString();

      // Ghép mã 16 chữ số: Loại giao hàng (1) + Product ID (7) + Random (8)
      const orderCode = `${deliveryType}${dummyProductId}${randomOrderNum}`;

      ordersToInsert.push({
        order_code: orderCode,
        user_id: dummyUserId,
        staff_id: staffId,
        status: i === 1 ? OrderStatus.SHIPPED : OrderStatus.PENDING, // Cho đơn đầu tiên trạng thái SHIPPED
        delivery_type: deliveryType,
        total_amount: 150000 + i * 25000, // Giá tiền ngẫu nhiên
        // Định dạng WKT (Well-Known Text) cho LINESTRING tọa độ
        shipping_address: 'LINESTRING(106.7009 10.7769, 106.7015 10.7775)',
      });
    }

    // 4. Lưu vào database
    const newOrders = this.orderRepo.create(ordersToInsert);
    await this.orderRepo.save(newOrders);

    console.log(
      `--- [Seed] Đã thêm mới ${ordersToInsert.length} đơn hàng mẫu vào hệ thống.`,
    );
  }
}
