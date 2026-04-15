import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIconsModule } from '@ng-icons/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { AuthService } from '@/auth/auth.service';
import { Router } from '@angular/router';
import { UserService } from '../users/service/user.service';

interface QuickAction {
  label: string;
  icon: string;
  colorClass: string;
  hoverClass: string;
  action: () => void;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgIconsModule, BaseChartDirective],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;
  latestUsers = signal<any[]>([]);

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
        data: [65, 59, 80, 81, 56, 55, 40, 72, 91, 67, 88, 95],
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
    // this.fetchLatestUsers();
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
    console.log('Filtering by:', period);
  }
}
