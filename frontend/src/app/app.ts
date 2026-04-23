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

  private socketService = inject(SocketService);
  private platformId = inject(PLATFORM_ID);

  ngOnInit() {
  
    if (!isPlatformBrowser(this.platformId)) return;

    const userData = localStorage.getItem('user_data');

    if (userData) {
      this.socketService.connect();

      setTimeout(() => {
        console.log('🧪 Sending test ping...');
        this.socketService.pingServer();
      }, 1000);
    }
  }
}
