import { Component, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgIconsModule],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  isCollapsed = signal(false);

  showUserMenu = false;

  userName = 'Trường Đông Minh';

  menuItems = [
    { icon: 'heroChartBar', label: 'Thống kê', route: '/admin/dashboard' },
    { icon: 'heroUsers', label: 'Nhân viên', route: '/admin/staffs' },
    { icon: 'heroShieldCheck', label: 'Phân quyền', route: '/admin/permissions' },
    { icon: 'heroUser', label: 'Người dùng', route: '/admin/users' },
    { icon: 'heroCube', label: 'Sản phẩm', route: '/admin/products' },
    { icon: 'heroShoppingCart', label: 'Đơn hàng', route: '/admin/orders' },
  ];

  toggleSidebar() {
    this.isCollapsed.update((v) => !v);
    if (this.isCollapsed()) {
      this.showUserMenu = false;
    }
  }

  toggleUserMenu() {
    if (!this.isCollapsed()) {
      this.showUserMenu = !this.showUserMenu;
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-section')) {
      this.showUserMenu = false;
    }
  }

  logout() {
    console.log('User logged out');
  }
}
