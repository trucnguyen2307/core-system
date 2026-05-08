import { Injectable } from '@angular/core';
import { BaseService } from '@core/services/base.service';
import { Observable } from 'rxjs';

// --- Financial ---
export interface FinancialSummary {
  totalRevenue: number;
  deliveryRevenue: number;
  productRevenue: number;
  totalRefunded: number;
  netRevenue: number;
  pendingRefundAmount: number;
  transactionCount: number;
  refundCount: number;
}

export interface MethodStat {
  methodName: string;
  methodCode: string;
  total: number;
  count: number;
}

export interface StatusStat {
  status: string;
  total: number;
  count: number;
}

// --- Time-based ---
export interface MonthlyStat {
  year: number;
  month: number;
  label: string;
  revenue: number;
  deliveryRevenue: number;
  productRevenue: number;
  refunded: number;
}

export interface YearlyStat {
  year: number;
  label: string;
  revenue: number;
  deliveryRevenue: number;
  productRevenue: number;
  refunded: number;
}

// --- Order ---
export interface OrderStat {
  status: string;
  count: number;
}

export interface DeliveryStat {
  status: string;
  count: number;
}

// --- Aggregate ---
export interface FinancialStats {
  summary: FinancialSummary;
  byPaymentMethod: MethodStat[];
  paymentByStatus: StatusStat[];
  refundByStatus: StatusStat[];
  monthlyStats: MonthlyStat[];
  yearlyStats: YearlyStat[];
  orderStats: OrderStat[];
  deliveryStats: DeliveryStat[];
}

@Injectable({ providedIn: 'root' })
export class FinancialReportService extends BaseService {
  private readonly endpoint = '/admin/payments/stats';

  getStats(): Observable<FinancialStats> {
    return this.http.get<FinancialStats>(`${this.baseUrl}${this.endpoint}`);
  }

  exportReport(sections: string[]): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/admin/payments/export`, { sections }, {
      responseType: 'blob',
      withCredentials: true,
    });
  }
}
