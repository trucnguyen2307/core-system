/* frontend/src/app/admin/layouts/admin-layout.component.ts */
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { SocketService } from '@core/socket/socket.service';
import { Subject, takeUntil } from 'rxjs';
import { SocketEvents } from '@core/socket/socket.type';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  templateUrl: './admin-layout.html',
})
export class AdminLayout implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  constructor(
    private socketService: SocketService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.listenToGlobalEvents();
  }

  /**
   * Listen to real-time events that affect the entire Admin Dashboard
   */
  private listenToGlobalEvents() {
    // 1. Listen for Delivery Updates (from Shippers or other Admins)
    this.socketService
      .onEvent<any>(SocketEvents.DELIVERY_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.showDeliveryToast(data);
      });

    // 2. You can add more global listeners here (e.g., Security, System Alerts)
    this.socketService
      .onEvent<any>(SocketEvents.SECURITY_FORCE_LOGOUT)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        toast.error('Cảnh báo bảo mật', {
          description: 'Tài khoản của bạn đã bị đăng xuất khỏi hệ thống.',
        });
      });
  }

  /**
   * Show a rich notification using ngx-sonner
   */
  private showDeliveryToast(data: any) {
    toast.success('Cập nhật vận chuyển', {
      description: `Vận đơn #${data.id} đã chuyển sang trạng thái: ${data.status}`,
    });
  }

  ngOnDestroy(): void {
    // Clean up subscriptions to prevent memory leaks and duplicate toasts
    this.destroy$.next();
    this.destroy$.complete();
  }
}
