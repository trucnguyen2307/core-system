import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgIconsModule],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  isCollapsed = signal(false);

  menuItems = [
    { icon: 'heroChartBar', label: 'Thống kê', route: '/admin/dashboard' },
    { icon: 'heroUsers', label: 'Nhân viên', route: '/admin/employees' },
    { icon: 'heroShieldCheck', label: 'Phân quyền', route: '/admin/permissions' },
    { icon: 'heroUserGroup', label: 'Người dùng', route: '/admin/users' },
  ];

  toggleSidebar() {
    this.isCollapsed.update((v) => !v);
  }
}
