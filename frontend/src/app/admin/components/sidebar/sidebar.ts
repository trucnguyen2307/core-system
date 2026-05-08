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
  requiredModules?: string[];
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
      icon: 'heroCurrencyDollar',
      label: 'Financial Report',
      route: '/admin/financial-report',
      module: 'financial-report',
      requiredModules: ['payments', 'paymentrefunds', 'paymentmethod'],
    },
    {
      icon: 'heroCube',
      label: 'Articles',
      route: '/admin/articles',
      module: 'articles',
    },
    { icon: 'heroUsers', label: 'Staff', route: '/admin/staffs', module: 'staffs' },
    { icon: 'heroShieldCheck', label: 'Permissions', route: '/admin/roles', module: 'roles' },
    { icon: 'heroUser', label: 'Users', route: '/admin/users', module: 'users' },
    {
      icon: 'heroChatBubbleLeftRight',
      label: 'Feedbacks',
      route: '/admin/feedbacks',
      module: 'feedback',
    },
    {
      icon: 'heroTruck',
      label: 'Logistics',
      module: 'logistics-parent',
      children: [
        {
          icon: 'heroClipboardDocumentCheck',
          label: 'Deliveries',
          route: '/admin/deliveries',
          module: 'delivery',
        },
        {
          icon: 'heroCog6Tooth',
          label: 'Delivery Methods',
          route: '/admin/delivery-methods',
          module: 'deliverymethod',
        },
      ],
    },
    {
      icon: 'heroShoppingCart',
      label: 'Orders',
      module: 'orders-parent',
      children: [
        { icon: 'heroListBullet', label: 'Order List', route: '/admin/orders', module: 'orders' },
        {
          icon: 'heroArrowPath',
          label: 'Order Refund',
          route: '/admin/orders-refund',
          module: 'orderrefund',
        },
      ],
    },
    {
      icon: 'heroCreditCard',
      label: 'Payments',
      module: 'payments-parent',
      children: [
        {
          icon: 'heroReceiptPercent',
          label: 'Payment History',
          route: '/admin/payment-history',
          module: 'payments',
        },
        {
          icon: 'heroArrowPathRoundedSquare',
          label: 'Payment Refunds',
          route: '/admin/payment-refunds',
          module: 'paymentrefunds',
        },
        {
          icon: 'heroCog6Tooth',
          label: 'Payment Methods',
          route: '/admin/payment-methods',
          module: 'paymentmethod',
        },
      ],
    },
    {
      icon: 'heroCube',
      label: 'Catalog',
      module: 'catalog',
      children: [
        { icon: 'heroTag', label: 'Categories', route: '/admin/categories', module: 'categories' },
        { icon: 'heroArchiveBox', label: 'Products', route: '/admin/products', module: 'products' },
      ],
    },
    {
      icon: 'heroDocumentText',
      label: 'Articles',
      route: '/admin/articles',
      module: 'articles',
    },
    { icon: 'heroUsers', label: 'Staff', route: '/admin/staffs', module: 'staffs' },
    { icon: 'heroShieldCheck', label: 'Roles', route: '/admin/roles', module: 'roles' },
    { icon: 'heroUser', label: 'Users', route: '/admin/users', module: 'users' },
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

  /**
   * Filter menu items based on user permissions, including recursive checks for child modules
   */
  menuItems = computed(() => {
    const userModules = this.authService.userModules() || [];
    const publicModules = ['dashboard'];

    const hasPermission = (moduleName: string) =>
      publicModules.includes(moduleName) || userModules.includes(moduleName);

    const filterRecursive = (item: MenuItem): MenuItem | null => {
      if (item.children && item.children.length > 0) {
        const filteredChildren = item.children
          .map((child) => filterRecursive(child))
          .filter((child): child is MenuItem => child !== null);

        if (hasPermission(item.module) || filteredChildren.length > 0) {
          return {
            ...item,
            children: filteredChildren.length > 0 ? filteredChildren : undefined,
          };
        }
        return null;
      }

      if (item.requiredModules) {
        return item.requiredModules.every((m) => hasPermission(m)) ? item : null;
      }

      return hasPermission(item.module) ? item : null;
    };

    return this.allMenuItems
      .map((item) => filterRecursive(item))
      .filter((item): item is MenuItem => item !== null);
  });

  /**
   * Identify if any sub-item of the given menu is currently active in the router
   */
  isChildActive(item: MenuItem): boolean {
    if (!item.children) return false;
    return item.children.some((child) => this.router.url.includes(child.route || ''));
  }

  /**
   * Handle the collapse/expand state of the main sidebar
   */
  toggleSidebar() {
    this.isCollapsed.update((v) => !v);
    if (this.isCollapsed()) {
      this.showUserMenu = false;
      this.expandedMenu.set(null);
    }
  }

  /**
   * Manage submenu expansion specifically for items with children
   */
  toggleSubmenu(label: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (this.isCollapsed()) this.isCollapsed.set(false);
    this.expandedMenu.update((current) => (current === label ? null : label));
  }

  /**
   * Trigger visibility of the user information dropdown
   */
  toggleUserMenu() {
    if (!this.isCollapsed()) this.showUserMenu = !this.showUserMenu;
  }

  /**
   * Close user menu when clicking outside of the profile section
   */
  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-section')) this.showUserMenu = false;
  }

  /**
   * Execute logout flow and redirect based on the user's role
   */
  logout() {
    const userRole = this.authService.currentUser()?.role?.name;
    const redirectUrl = userRole === 'Admin' ? '/admin/login' : '/staff/login';
    this.authService.logout('/admin/auth/logout', redirectUrl).subscribe();
  }

  /**
   * Navigate to the profile settings page
   */
  profile() {
    this.router.navigateByUrl('/admin/profile');
    this.showUserMenu = false;
  }
}
