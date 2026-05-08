import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { DataSource, Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import ExcelJS from 'exceljs';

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

  async exportFinancialReport(sections: string[]): Promise<Buffer> {
    const stats = await this.getFinancialStats();
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Financial System';
    workbook.created = new Date();

    const C = {
      navy:    'FF1E293B',
      blue:    'FF1D4ED8',
      blueL:   'FFEFF6FF',
      white:   'FFFFFFFF',
      gray50:  'FFF8FAFC',
      gray200: 'FFE2E8F0',
      gray400: 'FF94A3B8',
      green:   'FF059669',
      red:     'FFDC2626',
      amber:   'FFD97706',
    };

    const vnd = (v: number) =>
      new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v ?? 0));

    const pct = (n: number, d: number) =>
      d > 0 ? `${((n / d) * 100).toFixed(1)}%` : '0.0%';

    const reportDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });

    const setupSheet = (name: string, colWidths: number[]) => {
      const ws = workbook.addWorksheet(name);
      ws.columns = colWidths.map((w) => ({ width: w }));
      return ws;
    };

    const addCover = (ws: ExcelJS.Worksheet, title: string, cols: number) => {
      ws.mergeCells(1, 1, 1, cols);
      const t = ws.getRow(1);
      t.height = 40;
      t.getCell(1).value = title;
      t.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.navy } };
      t.getCell(1).font = { bold: true, size: 15, color: { argb: C.white }, name: 'Calibri' };
      t.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };

      ws.mergeCells(2, 1, 2, cols);
      const s = ws.getRow(2);
      s.height = 18;
      s.getCell(1).value = `Generated: ${reportDate}`;
      s.getCell(1).font = { size: 10, color: { argb: C.gray400 }, italic: true };
      s.getCell(1).alignment = { horizontal: 'center' };

      ws.getRow(3).height = 10;
    };

    const fullBorder = (
      outerStyle: ExcelJS.BorderStyle,
      innerStyle: ExcelJS.BorderStyle,
      outerColor: string,
      innerColor: string,
      col: number,
      totalCols: number,
    ): Partial<ExcelJS.Borders> => ({
      top:    { style: outerStyle, color: { argb: outerColor } },
      bottom: { style: outerStyle, color: { argb: outerColor } },
      left:   { style: col === 1           ? outerStyle : innerStyle,
                color: { argb: col === 1   ? outerColor : innerColor } },
      right:  { style: col === totalCols   ? outerStyle : innerStyle,
                color: { argb: col === totalCols ? outerColor : innerColor } },
    });

    const addColHeaders = (ws: ExcelJS.Worksheet, headers: string[]) => {
      const r = ws.addRow(headers);
      r.height = 26;
      r.eachCell((cell, col) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.blue } };
        cell.font = { bold: true, size: 10, color: { argb: C.white }, name: 'Calibri' };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: false };
        cell.border = fullBorder('medium', 'thin', C.navy, 'FF3B82F6', col, headers.length);
      });
      return r;
    };

    const styleDataRow = (r: ExcelJS.Row, idx: number, numCols: number[], totalCols: number) => {
      r.height = 20;
      r.eachCell({ includeEmpty: true }, (cell, col) => {
        cell.fill = {
          type: 'pattern', pattern: 'solid',
          fgColor: { argb: idx % 2 === 0 ? C.gray50 : C.white },
        };
        cell.font = { size: 10, name: 'Calibri' };
        cell.border = fullBorder('thin', 'thin', C.gray200, C.gray200, col, totalCols);
        cell.alignment = { horizontal: numCols.includes(col) ? 'right' : 'left' };
      });
    };

    const addTotalRow = (ws: ExcelJS.Worksheet, values: (string | number)[], numCols: number[]) => {
      const r = ws.addRow(values);
      r.height = 24;
      const totalCols = values.length;
      r.eachCell({ includeEmpty: true }, (cell, col) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.blueL } };
        cell.font = { bold: true, size: 10, name: 'Calibri', color: { argb: C.navy } };
        cell.border = fullBorder('medium', 'thin', C.navy, C.gray200, col, totalCols);
        cell.alignment = { horizontal: numCols.includes(col) ? 'right' : 'left' };
      });
    };

    // ── 1. Summary ────────────────────────────────────────────────────────────
    if (!sections.length || sections.includes('summary')) {
      const ws = setupSheet('Summary', [32, 24, 18]);
      addCover(ws, 'FINANCIAL SUMMARY REPORT', 3);
      addColHeaders(ws, ['Metric', 'Value', 'Note']);
      const { summary } = stats;
      const rows: [string, string, string][] = [
        ['Total Revenue',         vnd(summary.totalRevenue),       `${summary.transactionCount} transactions`],
        ['Product Revenue',       vnd(summary.productRevenue),     pct(summary.productRevenue, summary.totalRevenue) + ' of total'],
        ['Shipping Fees',         vnd(summary.deliveryRevenue),    pct(summary.deliveryRevenue, summary.totalRevenue) + ' of total'],
        ['Total Refunded',        vnd(summary.totalRefunded),      `${summary.refundCount} completed refunds`],
        ['Pending Refund Amount', vnd(summary.pendingRefundAmount), 'Awaiting processing'],
        ['Net Revenue',           vnd(summary.netRevenue),         'After all refunds'],
        ['Refund Rate',           pct(summary.totalRefunded, summary.totalRevenue), ''],
      ];
      rows.forEach((row, i) => {
        const r = ws.addRow(row);
        styleDataRow(r, i, [2], 3);
        if (row[0] === 'Net Revenue') {
          r.getCell(2).font = { bold: true, size: 11, color: { argb: C.green }, name: 'Calibri' };
        }
        if (row[0] === 'Total Refunded') {
          r.getCell(2).font = { bold: true, size: 10, color: { argb: C.red }, name: 'Calibri' };
        }
      });
    }

    // ── 2. Monthly Revenue ────────────────────────────────────────────────────
    if (!sections.length || sections.includes('monthly')) {
      const ws = setupSheet('Monthly Revenue', [10, 22, 22, 22, 22]);
      addCover(ws, `MONTHLY REVENUE — ${new Date().getFullYear()}`, 5);
      addColHeaders(ws, ['Month', 'Total Revenue', 'Product Revenue', 'Shipping Fees', 'Refunded']);
      let totRev = 0, totProd = 0, totDel = 0, totRef = 0;
      stats.monthlyStats.forEach((m, i) => {
        const r = ws.addRow([m.label, vnd(m.revenue), vnd(m.productRevenue), vnd(m.deliveryRevenue), vnd(m.refunded)]);
        styleDataRow(r, i, [2, 3, 4, 5], 5);
        totRev += m.revenue; totProd += m.productRevenue;
        totDel += m.deliveryRevenue; totRef += m.refunded;
      });
      addTotalRow(ws, ['TOTAL', vnd(totRev), vnd(totProd), vnd(totDel), vnd(totRef)], [2, 3, 4, 5]);
    }

    // ── 3. Yearly Revenue ─────────────────────────────────────────────────────
    if (!sections.length || sections.includes('yearly')) {
      const ws = setupSheet('Yearly Revenue', [10, 22, 22, 22, 22]);
      addCover(ws, 'YEARLY REVENUE OVERVIEW', 5);
      addColHeaders(ws, ['Year', 'Total Revenue', 'Product Revenue', 'Shipping Fees', 'Refunded']);
      stats.yearlyStats.forEach((y, i) => {
        const r = ws.addRow([y.label, vnd(y.revenue), vnd(y.productRevenue), vnd(y.deliveryRevenue), vnd(y.refunded)]);
        styleDataRow(r, i, [2, 3, 4, 5], 5);
      });
    }

    // ── 4. Payment Methods ────────────────────────────────────────────────────
    if (!sections.length || sections.includes('methods')) {
      const ws = setupSheet('Payment Methods', [22, 14, 24, 14]);
      addCover(ws, 'REVENUE BY PAYMENT METHOD', 4);
      addColHeaders(ws, ['Method', 'Code', 'Revenue', 'Transactions']);
      const totalMethodRev = stats.byPaymentMethod.reduce((s, m) => s + m.total, 0);
      stats.byPaymentMethod.forEach((m, i) => {
        const r = ws.addRow([m.methodName, m.methodCode, vnd(m.total), m.count]);
        styleDataRow(r, i, [3, 4], 4);
        r.getCell(3).note = pct(m.total, totalMethodRev) + ' of total';
      });
      addTotalRow(ws,
        ['TOTAL', '', vnd(totalMethodRev), stats.byPaymentMethod.reduce((s, m) => s + m.count, 0)],
        [3, 4],
      );
    }

    // ── 5. Payment Transactions ────────────────────────────────────────────────
    if (!sections.length || sections.includes('payments')) {
      const ws = setupSheet('Payment Transactions', [18, 14, 24]);
      addCover(ws, 'PAYMENT TRANSACTIONS BY STATUS', 3);
      addColHeaders(ws, ['Status', 'Count', 'Total Amount']);
      stats.paymentByStatus.forEach((p, i) => {
        const r = ws.addRow([p.status, p.count, vnd(p.total)]);
        styleDataRow(r, i, [2, 3], 3);
        if (p.status === 'SUCCESS') r.getCell(1).font = { bold: true, color: { argb: C.green }, size: 10 };
        if (p.status === 'FAILED')  r.getCell(1).font = { bold: true, color: { argb: C.red },   size: 10 };
      });
      addTotalRow(ws, [
        'TOTAL',
        stats.paymentByStatus.reduce((s, p) => s + p.count, 0),
        vnd(stats.paymentByStatus.reduce((s, p) => s + p.total, 0)),
      ], [2, 3]);
    }

    // ── 6. Refunds ────────────────────────────────────────────────────────────
    if (!sections.length || sections.includes('refunds')) {
      const ws = setupSheet('Refunds', [18, 14, 24]);
      addCover(ws, 'REFUND BREAKDOWN BY STATUS', 3);
      addColHeaders(ws, ['Status', 'Count', 'Total Amount']);
      const { summary } = stats;
      stats.refundByStatus.forEach((r, i) => {
        const row = ws.addRow([r.status, r.count, vnd(r.total)]);
        styleDataRow(row, i, [2, 3], 3);
        if (r.status === 'COMPLETED') row.getCell(1).font = { bold: true, color: { argb: C.green }, size: 10 };
        if (r.status === 'FAILED')    row.getCell(1).font = { bold: true, color: { argb: C.red },   size: 10 };
      });
      ws.addRow([]);
      const infoRow = ws.addRow(['Refund Rate', pct(summary.totalRefunded, summary.totalRevenue), '']);
      infoRow.getCell(1).font = { bold: true, size: 10, name: 'Calibri' };
      infoRow.getCell(2).font = { bold: true, color: { argb: C.amber }, size: 10, name: 'Calibri' };
    }

    // ── 7. Order Status ───────────────────────────────────────────────────────
    if (!sections.length || sections.includes('orders')) {
      const ws = setupSheet('Order Status', [20, 12, 12]);
      addCover(ws, 'ORDER STATUS BREAKDOWN', 3);
      addColHeaders(ws, ['Status', 'Count', 'Share']);
      const totalOrders = stats.orderStats.reduce((s, o) => s + o.count, 0);
      const sorted = [...stats.orderStats].sort((a, b) => b.count - a.count);
      sorted.forEach((o, i) => {
        const r = ws.addRow([o.status, o.count, pct(o.count, totalOrders)]);
        styleDataRow(r, i, [2, 3], 3);
      });
      addTotalRow(ws, ['TOTAL', totalOrders, '100%'], [2]);
    }

    // ── 8. Delivery Status ────────────────────────────────────────────────────
    if (!sections.length || sections.includes('deliveries')) {
      const ws = setupSheet('Delivery Status', [20, 12, 12]);
      addCover(ws, 'DELIVERY STATUS BREAKDOWN', 3);
      addColHeaders(ws, ['Status', 'Count', 'Share']);
      const totalDel = stats.deliveryStats.reduce((s, d) => s + d.count, 0);
      const sorted = [...stats.deliveryStats].sort((a, b) => b.count - a.count);
      sorted.forEach((d, i) => {
        const r = ws.addRow([d.status, d.count, pct(d.count, totalDel)]);
        styleDataRow(r, i, [2, 3], 3);
        if (d.status === 'DELIVERED') r.getCell(1).font = { bold: true, color: { argb: C.green }, size: 10 };
        if (d.status === 'FAILED')    r.getCell(1).font = { bold: true, color: { argb: C.red },   size: 10 };
      });
      addTotalRow(ws, ['TOTAL', totalDel, '100%'], [2]);
    }

    return Buffer.from(await workbook.xlsx.writeBuffer());
  }
}
