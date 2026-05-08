import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { DataSource, Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';

@Injectable()
export class PaymentsService extends BaseService<Payment, string> {
  constructor(
    @InjectRepository(Payment)
    protected readonly repo: Repository<Payment>,
    private readonly dataSource: DataSource,
  ) {
    super(repo);
  }

  async getFinancialStats() {
    const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const [
      paymentSummary,
      refundSummary,
      byMethod,
      paymentByStatus,
      refundByStatus,
      monthlyRevenue,
      monthlyRefunds,
      yearlyRevenue,
      yearlyRefunds,
      orderStats,
      monthlyOrders,
      yearlyOrders,
      deliveryStats,
    ] = await Promise.all([
      // All-time payment summary with delivery breakdown
      this.dataSource.query<any[]>(`
        SELECT
          COALESCE(SUM(CASE WHEN p.status = 'SUCCESS' THEN CAST(p.amount AS DECIMAL(12,3)) ELSE 0 END), 0) AS totalRevenue,
          COALESCE(SUM(CASE WHEN p.status = 'SUCCESS' THEN CAST(o.delivery_price AS DECIMAL(12,3)) ELSE 0 END), 0) AS deliveryRevenue,
          COALESCE(SUM(CASE WHEN p.status = 'SUCCESS'
            THEN CAST(p.amount AS DECIMAL(12,3)) - CAST(o.delivery_price AS DECIMAL(12,3))
            ELSE 0 END), 0) AS productRevenue,
          COUNT(CASE WHEN p.status = 'SUCCESS' THEN 1 END) AS transactionCount
        FROM payments p
        LEFT JOIN \`orders\` o ON p.order_id = o.id
      `),
      // All-time refund summary
      this.dataSource.query<any[]>(`
        SELECT
          COALESCE(SUM(CASE WHEN status = 'COMPLETED' THEN CAST(amount AS DECIMAL(12,2)) ELSE 0 END), 0) AS totalRefunded,
          COALESCE(SUM(CASE WHEN status IN ('PENDING','PROCESSING') THEN CAST(amount AS DECIMAL(12,2)) ELSE 0 END), 0) AS pendingRefundAmount,
          COUNT(*) AS refundCount
        FROM payment_refunds
      `),
      // Revenue by payment method
      this.dataSource.query<any[]>(`
        SELECT pm.name AS methodName, pm.code AS methodCode,
          COALESCE(SUM(CAST(p.amount AS DECIMAL(12,3))), 0) AS total,
          COUNT(p.id) AS count
        FROM payments p
        INNER JOIN payment_methods pm ON p.payment_method_id = pm.id
        WHERE p.status = 'SUCCESS'
        GROUP BY pm.id, pm.name, pm.code
      `),
      // Payment count/amount by status
      this.dataSource.query<any[]>(`
        SELECT status,
          COALESCE(SUM(CAST(amount AS DECIMAL(12,3))), 0) AS total,
          COUNT(id) AS count
        FROM payments
        GROUP BY status
      `),
      // Refund count/amount by status
      this.dataSource.query<any[]>(`
        SELECT status,
          COALESCE(SUM(CAST(amount AS DECIMAL(12,2))), 0) AS total,
          COUNT(id) AS count
        FROM payment_refunds
        GROUP BY status
      `),
      // Monthly revenue — current year (Jan–Dec)
      this.dataSource.query<any[]>(`
        SELECT YEAR(p.createdAt) AS year, MONTH(p.createdAt) AS month,
          COALESCE(SUM(CAST(p.amount AS DECIMAL(12,3))), 0) AS revenue,
          COALESCE(SUM(CAST(o.delivery_price AS DECIMAL(12,3))), 0) AS deliveryRevenue,
          COALESCE(SUM(CAST(p.amount AS DECIMAL(12,3)) - CAST(o.delivery_price AS DECIMAL(12,3))), 0) AS productRevenue
        FROM payments p
        LEFT JOIN \`orders\` o ON p.order_id = o.id
        WHERE p.status = 'SUCCESS'
          AND YEAR(p.createdAt) = YEAR(NOW())
        GROUP BY YEAR(p.createdAt), MONTH(p.createdAt)
      `),
      // Monthly refunds — current year
      this.dataSource.query<any[]>(`
        SELECT YEAR(processed_at) AS year, MONTH(processed_at) AS month,
          COALESCE(SUM(CAST(amount AS DECIMAL(12,2))), 0) AS refunded
        FROM payment_refunds
        WHERE status = 'COMPLETED'
          AND YEAR(processed_at) = YEAR(NOW())
        GROUP BY YEAR(processed_at), MONTH(processed_at)
      `),
      // Yearly revenue — from 2025 onwards
      this.dataSource.query<any[]>(`
        SELECT YEAR(p.createdAt) AS year,
          COALESCE(SUM(CAST(p.amount AS DECIMAL(12,3))), 0) AS revenue,
          COALESCE(SUM(CAST(o.delivery_price AS DECIMAL(12,3))), 0) AS deliveryRevenue,
          COALESCE(SUM(CAST(p.amount AS DECIMAL(12,3)) - CAST(o.delivery_price AS DECIMAL(12,3))), 0) AS productRevenue
        FROM payments p
        LEFT JOIN \`orders\` o ON p.order_id = o.id
        WHERE p.status = 'SUCCESS'
          AND YEAR(p.createdAt) >= 2025
        GROUP BY YEAR(p.createdAt)
        ORDER BY year ASC
      `),
      // Yearly refunds — from 2025 onwards
      this.dataSource.query<any[]>(`
        SELECT YEAR(processed_at) AS year,
          COALESCE(SUM(CAST(amount AS DECIMAL(12,2))), 0) AS refunded
        FROM payment_refunds
        WHERE status = 'COMPLETED'
          AND YEAR(processed_at) >= 2025
        GROUP BY YEAR(processed_at)
        ORDER BY year ASC
      `),
      // Order delivery outcome breakdown
      this.dataSource.query<any[]>(`
        SELECT status, COUNT(id) AS count
        FROM \`orders\`
        GROUP BY status
      `),
      // Monthly order counts — current year
      this.dataSource.query<any[]>(`
        SELECT YEAR(createdAt) AS year, MONTH(createdAt) AS month, COUNT(id) AS count
        FROM \`orders\`
        WHERE YEAR(createdAt) = YEAR(NOW())
        GROUP BY YEAR(createdAt), MONTH(createdAt)
      `),
      // Yearly order counts — from 2025 onwards
      this.dataSource.query<any[]>(`
        SELECT YEAR(createdAt) AS year, COUNT(id) AS count
        FROM \`orders\`
        WHERE YEAR(createdAt) >= 2025
        GROUP BY YEAR(createdAt)
        ORDER BY year ASC
      `),
      // Delivery count by status
      this.dataSource.query<any[]>(`
        SELECT status, COUNT(id) AS count
        FROM deliveries
        GROUP BY status
      `),
    ]);

    const now = new Date();
    const currentYear = now.getFullYear();

    // All 12 months of the current year (Jan–Dec)
    const monthlyStats = Array.from({ length: 12 }, (_, i) => ({
      year: currentYear,
      month: i + 1,
      label: MONTH_LABELS[i],
      revenue: 0,
      deliveryRevenue: 0,
      productRevenue: 0,
      refunded: 0,
    }));

    monthlyRevenue.forEach((r) => {
      const slot = monthlyStats.find((s) => s.year === Number(r.year) && s.month === Number(r.month));
      if (slot) {
        slot.revenue = Number(r.revenue);
        slot.deliveryRevenue = Number(r.deliveryRevenue);
        slot.productRevenue = Number(r.productRevenue);
      }
    });
    monthlyRefunds.forEach((r) => {
      const slot = monthlyStats.find((s) => s.year === Number(r.year) && s.month === Number(r.month));
      if (slot) slot.refunded = Number(r.refunded);
    });

    // Yearly slots from 2025 to current year
    const START_YEAR = 2025;
    const yearCount = Math.max(currentYear - START_YEAR + 1, 1);
    const yearlyStats = Array.from({ length: yearCount }, (_, i) => ({
      year: START_YEAR + i,
      label: String(START_YEAR + i),
      revenue: 0,
      deliveryRevenue: 0,
      productRevenue: 0,
      refunded: 0,
    }));

    yearlyRevenue.forEach((r) => {
      const slot = yearlyStats.find((s) => s.year === Number(r.year));
      if (slot) {
        slot.revenue = Number(r.revenue);
        slot.deliveryRevenue = Number(r.deliveryRevenue);
        slot.productRevenue = Number(r.productRevenue);
      }
    });
    yearlyRefunds.forEach((r) => {
      const slot = yearlyStats.find((s) => s.year === Number(r.year));
      if (slot) slot.refunded = Number(r.refunded);
    });

    // Monthly order count slots — current year, Jan–Dec
    const orderMonthlyStats = Array.from({ length: 12 }, (_, i) => ({
      label: MONTH_LABELS[i],
      count: 0,
    }));
    monthlyOrders.forEach((r) => {
      const idx = Number(r.month) - 1;
      if (idx >= 0 && idx < 12) orderMonthlyStats[idx].count = Number(r.count);
    });

    // Yearly order count slots — 2025 onwards
    const orderYearlyStats = Array.from({ length: yearCount }, (_, i) => ({
      label: String(START_YEAR + i),
      count: 0,
    }));
    yearlyOrders.forEach((r) => {
      const slot = orderYearlyStats.find((s) => s.label === String(r.year));
      if (slot) slot.count = Number(r.count);
    });

    const totalRevenue = Number(paymentSummary[0].totalRevenue);
    const totalRefunded = Number(refundSummary[0].totalRefunded);

    return {
      summary: {
        totalRevenue,
        deliveryRevenue: Number(paymentSummary[0].deliveryRevenue),
        productRevenue: Number(paymentSummary[0].productRevenue),
        totalRefunded,
        netRevenue: totalRevenue - totalRefunded,
        pendingRefundAmount: Number(refundSummary[0].pendingRefundAmount),
        transactionCount: Number(paymentSummary[0].transactionCount),
        refundCount: Number(refundSummary[0].refundCount),
      },
      byPaymentMethod: byMethod.map((m) => ({
        methodName: m.methodName,
        methodCode: m.methodCode,
        total: Number(m.total),
        count: Number(m.count),
      })),
      paymentByStatus: paymentByStatus.map((s) => ({
        status: s.status,
        total: Number(s.total),
        count: Number(s.count),
      })),
      refundByStatus: refundByStatus.map((s) => ({
        status: s.status,
        total: Number(s.total),
        count: Number(s.count),
      })),
      monthlyStats,
      yearlyStats,
      orderStats: orderStats.map((s) => ({
        status: s.status as string,
        count: Number(s.count),
      })),
      deliveryStats: deliveryStats.map((s) => ({
        status: s.status as string,
        count: Number(s.count),
      })),
    };
  }
}
