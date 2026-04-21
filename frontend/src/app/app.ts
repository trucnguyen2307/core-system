import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SocketService } from '@core/socket/socket.service';
import { NgxSonnerToaster } from 'ngx-sonner';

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
  ngOnInit() {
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
// export class App {
//   protected readonly title = signal('frontend');
// }
