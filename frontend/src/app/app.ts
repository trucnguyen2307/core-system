import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SocketService } from '@core/socket/socket.service';
import { NgxSonnerToaster } from 'ngx-sonner';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NgxSonnerToaster],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('frontend');
  protected isBrowser: boolean;

  private socketService = inject(SocketService);
  private platformId = inject(PLATFORM_ID);

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    if (!this.isBrowser) return;

    const userData =
      localStorage.getItem('client_user_data') || localStorage.getItem('admin_user_data');

    if (userData) {
      this.socketService.connect();
    }
  }
}
