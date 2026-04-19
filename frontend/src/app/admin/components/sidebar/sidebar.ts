import { Component, signal, HostListener, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { AuthService } from '@/auth/auth.service';
import { filter } from 'rxjs';

interface MenuItem {
  icon: string;
  label: string;
  route?: string;
  module: string;
  children?: MenuItem[];
}

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgIconsModule],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  private authService = inject(AuthService);
  public router = inject(Router);

  isCollapsed = signal(false);
  expandedMenu = signal<string | null>(null);
  showUserMenu = false;

  user = this.authService.currentUser;

  private allMenuItems: MenuItem[] = [
    { icon: 'heroChartBar', label: 'Dashboard', route: '/admin/dashboard', module: 'dashboard' },
    {
      icon: 'heroCube',
      label: 'Catalog',
      module: 'products',
      children: [
        { icon: 'heroTag', label: 'Categories', route: '/admin/categories', module: 'categories' },
        { icon: 'heroArchiveBox', label: 'Products', route: '/admin/products', module: 'products' },
      ],
    },
    { icon: 'heroUsers', label: 'Staff', route: '/admin/staffs', module: 'staffs' },
    { icon: 'heroShieldCheck', label: 'Permissions', route: '/admin/roles', module: 'roles' },
    { icon: 'heroUser', label: 'Users', route: '/admin/users', module: 'users' },
    {
      icon: 'heroShoppingCart',
      label: 'Orders',
      module: 'orders',
      children: [
        { icon: 'heroListBullet', label: 'Order List', route: '/admin/orders', module: 'orders' },
        {
          icon: 'heroArrowPath',
          label: 'Order Refund',
          route: '/admin/orders-refund',
          module: 'orders',
        },
      ],
    },
    {
      icon: 'heroChartBar',
      label: 'Payment History',
      route: '/admin/payment-history',
      module: 'payment-history',
    },
<<<<<<< Updated upstream
=======
    { icon: 'heroUser', label: 'Người dùng', route: '/admin/users', module: 'users' },
    { icon: 'heroCube', label: 'Sản phẩm', route: '/admin/products', module: 'products' },
    { icon: 'heroShoppingCart', label: 'Đơn hàng', route: '/admin/orders', module: 'orders' },
    {
      icon: 'heroCreditCard',
      label: 'Lịch sử thanh toán',
      route: '/admin/payment-history',
      module: 'payment-history',
    },
>>>>>>> Stashed changes
  ];

  constructor() {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      const activeParent = this.allMenuItems.find((item) => this.isChildActive(item));
      if (!activeParent) {
        this.expandedMenu.set(null);
      } else {
        this.expandedMenu.set(activeParent.label);
      }
    });
  }

  menuItems = computed(() => {
    const userModules = this.authService.userModules();
<<<<<<< Updated upstream
    const filterItem = (item: MenuItem): boolean => {
      if (item.children) {
        const filteredChildren = item.children.filter((child) => filterItem(child));
        return filteredChildren.length > 0;
      }
      const publicModules = ['dashboard', 'products', 'categories'];
      return publicModules.includes(item.module) || userModules.includes(item.module);
    };
    return this.allMenuItems.filter((item) => filterItem(item));
=======

    return this.allMenuItems.filter((item) => {
      if (
        item.module === 'dashboard' ||
        item.module === 'products' ||
        item.module === 'categories' ||
        item.module === 'payment-history'
      )
        return true;

      return userModules.includes(item.module);
    });
>>>>>>> Stashed changes
  });

  isChildActive(item: MenuItem): boolean {
    if (!item.children) return false;
    return item.children.some((child) => this.router.url.includes(child.route || ''));
  }

  toggleSidebar() {
    this.isCollapsed.update((v) => !v);
    if (this.isCollapsed()) {
      this.showUserMenu = false;
      this.expandedMenu.set(null);
    }
  }

  toggleSubmenu(label: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (this.isCollapsed()) this.isCollapsed.set(false);
    this.expandedMenu.update((current) => (current === label ? null : label));
  }

  toggleUserMenu() {
    if (!this.isCollapsed()) this.showUserMenu = !this.showUserMenu;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-section')) this.showUserMenu = false;
  }

  logout() {
    const userRole = this.authService.currentUser()?.role?.name;
    const redirectUrl = userRole === 'Admin' ? '/admin/login' : '/staff/login';
    this.authService.logout('/admin/auth/logout', redirectUrl).subscribe();
  }

  profile() {
    this.router.navigateByUrl('/admin/profile');
    this.showUserMenu = false;
  }
}
