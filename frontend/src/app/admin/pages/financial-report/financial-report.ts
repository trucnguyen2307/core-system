import { Component, OnInit, signal, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIconsModule } from '@ng-icons/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import {
  FinancialReportService,
  FinancialStats,
  MonthlyStat,
  YearlyStat,
  MethodStat,
} from './service/financial-report.service';

@Component({
  selector: 'app-financial-report',
  standalone: true,
  imports: [CommonModule, NgIconsModule, BaseChartDirective],
  templateUrl: './financial-report.html',
})
export class FinancialReport implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  private service = inject(FinancialReportService);

  stats = signal<FinancialStats | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  period = signal<'month' | 'year'>('month');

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

  ngOnInit() {
    this.service.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.buildChart(data.monthlyStats);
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
    setTimeout(() => this.chart?.update(), 100);
  }

  getMethodShare(item: MethodStat): number {
    const total = this.stats()?.byPaymentMethod.reduce((s, m) => s + m.total, 0) ?? 0;
    return total > 0 ? Math.round((item.total / total) * 100) : 0;
  }
}
