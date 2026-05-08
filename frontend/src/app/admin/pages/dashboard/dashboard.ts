import { Component, OnInit, signal, inject, computed, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIconsModule } from '@ng-icons/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { AuthService } from '@/auth/auth.service';
import { Router } from '@angular/router';
import { UserService } from '../users/service/user.service';
import { OrderService } from '../orders/service/order.service';

interface QuickAction {
  label: string;
  icon: string;
  colorClass: string;
  hoverClass: string;
  action: () => void;
}

interface TrafficStat {
  source: string;
  device: string;
  os: string;
  ip: string;
  userAgent: string;
  count: number;
  percentage: number;
  icon: string;
}
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgIconsModule, BaseChartDirective],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);
  private orderService = inject(OrderService);
  currentUser = this.authService.currentUser;
  latestUsers = signal<any[]>([]);
  selectedPeriod = signal<'month' | 'year'>('year');
  trafficSources = signal<any[]>([]);

  quickActions: QuickAction[] = [
    {
      label: 'New Product',
      icon: 'heroPlusCircle',
      colorClass: 'bg-blue-50 text-blue-600',
      hoverClass: 'hover:border-blue-500 group-hover:bg-blue-600',
      action: () => this.router.navigate(['/admin/products/create']),
    },
    {
      label: 'Export Report',
      icon: 'heroArrowDownTray',
      colorClass: 'bg-green-50 text-green-600',
      hoverClass: 'hover:border-green-500 group-hover:bg-green-600',
      action: () => console.log('Exporting...'),
    },
    {
      label: 'Staff List',
      icon: 'heroUsers',
      colorClass: 'bg-purple-50 text-purple-600',
      hoverClass: 'hover:border-purple-500 group-hover:bg-purple-600',
      action: () => this.router.navigate(['/admin/users']),
    },
    {
      label: 'Site Settings',
      icon: 'heroCog6Tooth',
      colorClass: 'bg-gray-100 text-black',
      hoverClass: 'hover:border-black group-hover:bg-black',
      action: () => this.router.navigate(['/admin/settings']),
    },
  ];

  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        label: 'Revenue',
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        borderWidth: 3,
      },
    ],
  };
  loadAnalytics() {
    this.orderService.getRevenueStats().subscribe({
      next: (res) => {
        const monthlyData = new Array(12).fill(0);

        if (res && res.length > 0) {
          res.forEach((item: any) => {
            const monthIndex = parseInt(item.month) - 1;
            if (monthIndex >= 0 && monthIndex < 12) {
              monthlyData[monthIndex] = Number(item.revenue);
            }
          });
        }

        if (this.lineChartData.datasets[0]) {
          this.lineChartData.datasets[0].data = [...monthlyData];

          if (this.chart) {
            this.chart.update();
          } else {
            setTimeout(() => this.chart?.update(), 200);
          }
        }
      },
      error: (err) => console.error('Lỗi API:', err),
    });
  }
  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: '#fff',
        titleColor: '#000',
        bodyColor: '#666',
        borderColor: '#eee',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: {
        grid: { color: '#f3f4f6', drawTicks: false },
        border: { display: false },
        ticks: { padding: 10 },
      },
    },
  };

  urgentOrders = signal([
    { id: 'ORD-7721', customer: 'Alex Rivera', total: 120.5, time: '12 mins ago' },
    { id: 'ORD-8812', customer: 'Sarah Jenkins', total: 450.0, time: '45 mins ago' },
    { id: 'ORD-9901', customer: 'Michael Chen', total: 89.99, time: '1 hour ago' },
  ]);

  ngOnInit() {
    this.loadAnalytics();
    this.fetchTrafficData();
  }
  // fetchLatestUsers() {
  //   this.userService.paginate({ page: 1, limit: 5, sort: 'createdAt:desc' }).subscribe((res) => {
  //     this.latestUsers.set(res.data);
  //   });
  // }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  filterData(period: 'month' | 'year') {
    this.selectedPeriod.set(period);

    if (period === 'month') {
      this.lineChartData.labels = Array.from({ length: 30 }, (_, i) => `${i + 1}`);
    } else {
      this.lineChartData.labels = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ];
      this.loadAnalytics();
    }

    this.chart?.update();
  }

  fetchTrafficData() {
    this.userService.getTrafficStats().subscribe({
      next: (res: any[]) => {
        if (!res) return;
        const mappedData: TrafficStat[] = res.map((item) => ({
          source: item.source || 'Unknown',
          device: item.device || 'Desktop',
          os: item.os || 'Unknown',
          ip: item.ip || '0.0.0.0',
          userAgent: item.userAgent || '',
          count: Number(item.count),
          percentage: Number(item.percentage) || 0,
          icon: this.getIcon(item.source || ''),
        }));

        this.trafficSources.set(mappedData);
      },
      error: (err) => console.error('Lỗi khi gọi API Traffic:', err),
    });
  }

  getIcon(source: string): string {
    const s = source.toLowerCase();
    if (s.includes('chrome')) return 'heroGlobeAlt';
    if (s.includes('edge')) return 'heroGlobeAlt';
    if (s.includes('safari')) return 'heroCursorArrowRays';
    if (s.includes('firefox')) return 'heroFire';
    return 'heroDevicePhoneMobile';
  }
}
