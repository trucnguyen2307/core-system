import { Component, signal, HostListener, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { AuthService } from '@/auth/auth.service';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgIconsModule],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  isCollapsed = signal(false);
  showUserMenu = false;

  user = this.authService.currentUser;

  private allMenuItems = [
    { icon: 'heroChartBar', label: 'Dashboard', route: '/admin/dashboard', module: 'dashboard' },
    { icon: 'heroUsers', label: 'Staff', route: '/admin/staffs', module: 'staffs' },
    { icon: 'heroTag', label: 'Categories', route: '/admin/categories', module: 'categories' },
    { icon: 'heroShieldCheck', label: 'Permissions', route: '/admin/roles', module: 'roles' },
    { icon: 'heroUser', label: 'Users', route: '/admin/users', module: 'users' },
    { icon: 'heroCube', label: 'Products', route: '/admin/products', module: 'products' },
    { icon: 'heroShoppingCart', label: 'Orders', route: '/admin/orders', module: 'orders' },
  ];

  menuItems = computed(() => {
    const userModules = this.authService.userModules();

    return this.allMenuItems.filter((item) => {
      if (
        item.module === 'dashboard' ||
        item.module === 'products' ||
        item.module === 'categories'
      ) {
        return true;
      }

      return userModules.includes(item.module);
    });
  });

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
    const userRole = this.authService.currentUser()?.role?.name;
    const redirectUrl = userRole === 'Admin' ? '/admin/login' : '/staff/login';

    this.authService.logout('/admin/auth/logout', redirectUrl).subscribe();
  }

  profile() {
    this.router.navigateByUrl('/admin/profile');
    this.showUserMenu = false;
  }
}
