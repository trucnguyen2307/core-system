import { Component, OnInit, signal, inject, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgIconsModule } from '@ng-icons/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import {
  FinancialReportService,
  FinancialStats,
  MonthlyStat,
  YearlyStat,
  MethodStat,
  DeliveryStat,
} from './service/financial-report.service';

@Component({
  selector: 'app-financial-report',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIconsModule, BaseChartDirective],
  templateUrl: './financial-report.html',
})
export class FinancialReport implements OnInit {
  @ViewChildren(BaseChartDirective) charts!: QueryList<BaseChartDirective>;

  private service = inject(FinancialReportService);

  stats = signal<FinancialStats | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  period = signal<'month' | 'year'>('month');

  showExportModal = signal(false);
  exporting = signal(false);

  readonly exportSections = [
    { key: 'summary',    label: 'Financial Summary',    selected: true },
    { key: 'monthly',    label: 'Monthly Revenue',       selected: true },
    { key: 'yearly',     label: 'Yearly Revenue',        selected: true },
    { key: 'methods',    label: 'Payment Methods',       selected: true },
    { key: 'payments',   label: 'Payment Transactions',  selected: true },
    { key: 'refunds',    label: 'Refunds',               selected: true },
    { key: 'orders',     label: 'Order Status',          selected: true },
    { key: 'deliveries', label: 'Delivery Status',       selected: true },
  ];

  readonly vnd = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(val ?? 0));

  readonly paymentStatusConfig: Record<string, { label: string; cls: string }> = {
    SUCCESS:  { label: 'Success',  cls: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
    PENDING:  { label: 'Pending',  cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
    FAILED:   { label: 'Failed',   cls: 'bg-rose-50 text-rose-700 border border-rose-100' },
    REFUNDED: { label: 'Refunded', cls: 'bg-violet-50 text-violet-700 border border-violet-100' },
  };

  readonly refundStatusConfig: Record<string, { label: string; cls: string }> = {
    PENDING:    { label: 'Pending',    cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
    PROCESSING: { label: 'Processing', cls: 'bg-blue-50 text-blue-700 border border-blue-100' },
    COMPLETED:  { label: 'Completed',  cls: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
    FAILED:     { label: 'Failed',     cls: 'bg-rose-50 text-rose-700 border border-rose-100' },
  };

  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Product Revenue',
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.07)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#3b82f6',
        borderWidth: 2,
      },
      {
        data: [],
        label: 'Delivery Revenue',
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.07)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#8b5cf6',
        borderWidth: 2,
      },
      {
        data: [],
        label: 'Refunded',
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244,63,94,0.05)',
        fill: false,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#f43f5e',
        borderWidth: 2,
        borderDash: [5, 4],
      },
    ],
  };

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          padding: 18,
          font: { size: 11, weight: 500 },
          color: '#6b7280',
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: '#fff',
        titleColor: '#111',
        bodyColor: '#6b7280',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        padding: 12,
        boxPadding: 5,
        callbacks: {
          label: (ctx) =>
            ` ${ctx.dataset.label}: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(ctx.parsed.y ?? 0)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { font: { size: 11 }, color: '#9ca3af' },
      },
      y: {
        grid: { color: '#f3f4f6', drawTicks: false },
        border: { display: false },
        ticks: {
          padding: 10,
          font: { size: 11 },
          color: '#9ca3af',
          callback: (v) => {
            const n = Number(v);
            if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
            if (n >= 1_000_000) return (n / 1_000_000).toFixed(0) + 'M';
            if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
            return String(n);
          },
        },
      },
    },
  };

  readonly deliveryStatusConfig: Record<string, { label: string; color: string; cls: string }> = {
    PENDING:   { label: 'Pending',   color: '#f59e0b', cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
    ASSIGNED:  { label: 'Assigned',  color: '#8b5cf6', cls: 'bg-violet-50 text-violet-700 border border-violet-100' },
    SHIPPED:   { label: 'Shipped',   color: '#0ea5e9', cls: 'bg-sky-50 text-sky-700 border border-sky-100' },
    DELIVERED: { label: 'Delivered', color: '#10b981', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
    FAILED:    { label: 'Failed',    color: '#f43f5e', cls: 'bg-rose-50 text-rose-700 border border-rose-100' },
  };

  readonly orderStatusConfig: Record<string, { label: string; color: string; cls: string }> = {
    DELIVERED:  { label: 'Delivered',  color: '#10b981', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
    COMPLETED:  { label: 'Completed',  color: '#3b82f6', cls: 'bg-blue-50 text-blue-700 border border-blue-100' },
    CANCELLED:  { label: 'Cancelled',  color: '#f43f5e', cls: 'bg-rose-50 text-rose-700 border border-rose-100' },
    FAILED:     { label: 'Failed',     color: '#f97316', cls: 'bg-orange-50 text-orange-700 border border-orange-100' },
    PENDING:    { label: 'Pending',    color: '#f59e0b', cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
    PROCESSING: { label: 'Processing', color: '#6366f1', cls: 'bg-indigo-50 text-indigo-700 border border-indigo-100' },
    ASSIGNED:   { label: 'Assigned',   color: '#8b5cf6', cls: 'bg-violet-50 text-violet-700 border border-violet-100' },
    SHIPPED:    { label: 'Shipped',    color: '#0ea5e9', cls: 'bg-sky-50 text-sky-700 border border-sky-100' },
  };

  donutChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [{ data: [], backgroundColor: [], borderWidth: 0, hoverOffset: 4 }],
  };

  donutDeliveryChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [{ data: [], backgroundColor: [], borderWidth: 0, hoverOffset: 4 }],
  };

  readonly donutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#fff',
        titleColor: '#111',
        bodyColor: '#6b7280',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.parsed}`,
        },
      },
    },
  };

  ngOnInit() {
    this.service.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.buildChart(data.monthlyStats);
        this.buildDonut(data.orderStats);
        this.buildDeliveryDonut(data.deliveryStats);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load financial data.');
        this.loading.set(false);
      },
    });
  }

  switchPeriod(p: 'month' | 'year') {
    this.period.set(p);
    const data = this.stats();
    if (!data) return;
    if (p === 'month') {
      this.buildChart(data.monthlyStats);
    } else {
      this.buildChart(data.yearlyStats);
    }
  }

  private buildChart(slots: (MonthlyStat | YearlyStat)[]) {
    this.lineChartData = {
      ...this.lineChartData,
      labels: slots.map((s) => s.label),
      datasets: [
        { ...this.lineChartData.datasets[0], data: slots.map((s) => s.productRevenue) },
        { ...this.lineChartData.datasets[1], data: slots.map((s) => s.deliveryRevenue) },
        { ...this.lineChartData.datasets[2], data: slots.map((s) => s.refunded) },
      ],
    };
    setTimeout(() => this.charts?.forEach((c) => c.update()), 100);
  }

  private buildDonut(orderStats: { status: string; count: number }[]) {
    const sorted = [...orderStats].sort((a, b) => b.count - a.count);
    this.donutChartData = {
      labels: sorted.map((s) => this.orderStatusConfig[s.status]?.label ?? s.status),
      datasets: [{
        data: sorted.map((s) => s.count),
        backgroundColor: sorted.map((s) => this.orderStatusConfig[s.status]?.color ?? '#6b7280'),
        borderWidth: 0,
        hoverOffset: 4,
      }],
    };
    setTimeout(() => this.charts?.forEach((c) => c.update()), 100);
  }

  private buildDeliveryDonut(stats: DeliveryStat[]) {
    const sorted = [...stats].sort((a, b) => b.count - a.count);
    this.donutDeliveryChartData = {
      labels: sorted.map((s) => this.deliveryStatusConfig[s.status]?.label ?? s.status),
      datasets: [{
        data: sorted.map((s) => s.count),
        backgroundColor: sorted.map((s) => this.deliveryStatusConfig[s.status]?.color ?? '#6b7280'),
        borderWidth: 0,
        hoverOffset: 4,
      }],
    };
    setTimeout(() => this.charts?.forEach((c) => c.update()), 100);
  }

  getMethodShare(item: MethodStat): number {
    const total = this.stats()?.byPaymentMethod.reduce((s, m) => s + m.total, 0) ?? 0;
    return total > 0 ? Math.round((item.total / total) * 100) : 0;
  }

  totalOrderCount(): number {
    return this.stats()?.orderStats.reduce((s, r) => s + r.count, 0) ?? 0;
  }

  getOrderShare(count: number): number {
    const total = this.totalOrderCount();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }

  totalDeliveryCount(): number {
    return this.stats()?.deliveryStats?.reduce((s, r) => s + r.count, 0) ?? 0;
  }

  getDeliveryShare(count: number): number {
    const total = this.totalDeliveryCount();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }

  exportReport() {
    const sections = this.exportSections.filter((s) => s.selected).map((s) => s.key);
    if (!sections.length) return;

    this.exporting.set(true);
    this.service.exportReport(sections).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `financial-report-${new Date().toISOString().split('T')[0]}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
        this.exporting.set(false);
        this.showExportModal.set(false);
      },
      error: () => this.exporting.set(false),
    });
  }
}
