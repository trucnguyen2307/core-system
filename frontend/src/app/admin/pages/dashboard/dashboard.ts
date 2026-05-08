import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  inject,
  ViewChildren,
  QueryList,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { AuthService } from '@/auth/auth.service';
import { UserService } from '../users/service/user.service';

interface DashboardStats {
  users: {
    total: number;
    active: number;
    blocked: number;
    pending: number;
    newThisMonth: number;
    newThisWeek: number;
  };
  pending: {
    orders: number;
    orderRefunds: number;
    paymentRefunds: number;
    activeDeliveries: number;
  };
  recentUsers: {
    id: string;
    fullName: string;
    email: string;
    avatar?: string;
    status: string;
    createdAt: string;
  }[];
  browserStats: { label: string; count: number }[];
  userGrowth?: { month: string; count: number }[];
  activeNow?: number;
  topOrderers?: {
    id: string;
    fullName: string;
    email: string;
    avatar: string | null;
    orderCount: number;
    totalSpent: number;
  }[];
}

interface QuickAction {
  label: string;
  icon: string;
  iconColor: string;
  bgColor: string;
  route: string;
  queryParams?: Record<string, string>;
  module?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgIconsModule, BaseChartDirective],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit, OnDestroy {
  @ViewChildren(BaseChartDirective) charts!: QueryList<BaseChartDirective>;

  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;
  readonly userModules = this.authService.userModules;

  stats = signal<DashboardStats | null>(null);

  readonly vnd = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(val ?? 0));
  loading = signal(true);

  currentTime = signal(new Date());
  private clockInterval?: ReturnType<typeof setInterval>;

  private readonly _allActions: QuickAction[] = [
    {
      label: 'Financial Report',
      icon: 'heroCurrencyDollar',
      iconColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      route: '/admin/financial-report',
      module: 'payments',
    },
    {
      label: 'New Product',
      icon: 'heroPlusCircle',
      iconColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      route: '/admin/products/create',
      module: 'products',
    },
    {
      label: 'New Staff',
      icon: 'heroUserPlus',
      iconColor: 'text-sky-600',
      bgColor: 'bg-sky-50',
      route: '/admin/staffs/create',
      module: 'staffs',
    },
    {
      label: 'All Users',
      icon: 'heroUsers',
      iconColor: 'text-gray-600',
      bgColor: 'bg-gray-100',
      route: '/admin/users',
      module: 'users',
    },
  ];

  visibleActions = computed(() => {
    const mods = this.userModules();
    return this._allActions.filter((a) => !a.module || mods.includes(a.module));
  });

  hasPendingSection = computed(() => {
    const mods = this.userModules();
    return (
      mods.includes('orders') ||
      mods.includes('orderrefund') ||
      mods.includes('paymentrefunds') ||
      mods.includes('delivery')
    );
  });

  lineData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'New Users',
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.07)',
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#3b82f6',
        pointBorderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        titleColor: '#f9fafb',
        bodyColor: '#d1d5db',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        callbacks: { label: (ctx) => ` ${ctx.parsed.y} new users` },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af', font: { size: 10 } },
        border: { display: false },
      },
      y: {
        grid: { color: '#f3f4f6' },
        ticks: { color: '#9ca3af', font: { size: 10 } },
        beginAtZero: true,
        border: { display: false },
      },
    },
  };

  doughnutData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: ['#3b82f6', '#8b5cf6', '#f43f5e', '#10b981', '#f59e0b', '#6b7280'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        titleColor: '#f9fafb',
        bodyColor: '#d1d5db',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
      },
    },
  };

  readonly BROWSER_COLORS = ['#3b82f6', '#8b5cf6', '#f43f5e', '#10b981', '#f59e0b', '#6b7280'];

  ngOnInit() {
    this.clockInterval = setInterval(() => this.currentTime.set(new Date()), 1000);

    this.userService.getDashboardStats().subscribe({
      next: (data: DashboardStats) => {
        this.stats.set(data);

        if (data.userGrowth?.length) {
          this.lineData = {
            labels: data.userGrowth.map((r) => this.formatMonth(r.month)),
            datasets: [
              {
                data: data.userGrowth.map((r) => r.count),
                label: 'New Users',
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59,130,246,0.07)',
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#3b82f6',
                pointBorderWidth: 2,
                fill: true,
                tension: 0.4,
              },
            ],
          };
        }

        this.doughnutData = {
          labels: data.browserStats.map((b) => b.label),
          datasets: [
            {
              data: data.browserStats.map((b) => b.count),
              backgroundColor: this.BROWSER_COLORS.slice(0, data.browserStats.length),
              borderWidth: 0,
              hoverOffset: 4,
            },
          ],
        };

        this.loading.set(false);
        setTimeout(() => this.charts.forEach((c) => c.update()), 100);
      },
      error: () => this.loading.set(false),
    });
  }

  ngOnDestroy() {
    clearInterval(this.clockInterval);
  }

  formatTime(d: Date): string {
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  formatDate(d: Date): string {
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  private formatMonth(ym: string): string {
    const [y, m] = ym.split('-');
    const labels = [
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
    return `${labels[parseInt(m, 10) - 1]} '${y.slice(2)}`;
  }

  hasModule(mod: string): boolean {
    return this.userModules().includes(mod);
  }

  totalBrowserSessions(): number {
    return this.stats()?.browserStats.reduce((s, b) => s + b.count, 0) ?? 0;
  }

  getBrowserShare(count: number): number {
    const total = this.totalBrowserSessions();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }

  navigateTo(route: string, queryParams?: Record<string, string>) {
    this.router.navigate([route], queryParams ? { queryParams } : {});
  }

  navigateAction(action: QuickAction) {
    this.navigateTo(action.route, action.queryParams);
  }

  getGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  timeAgo(date: string): string {
    const diff = (Date.now() - new Date(date).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }
}
