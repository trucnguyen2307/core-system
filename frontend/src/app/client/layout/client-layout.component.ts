import { Component, ViewChild } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { ChatComponent } from '../chat/chat.component';
import { Login } from '../../auth/login/login';
import { Router } from '@angular/router';
@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    NgIconsModule,
    ChatComponent,

  ],
  template: `
    <div class="min-h-screen bg-white flex flex-col font-sans">

      <!-- NAVBAR -->
      <nav class="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-slate-100">
        <div class="max-w-7xl mx-auto px-4">
          <div class="flex justify-between h-16 items-center">

            <!-- LOGO -->
            <div class="flex items-center gap-2 cursor-pointer" routerLink="/">
              <div class="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center">
                <ng-icon name="heroShieldCheck" class="text-white text-xl"></ng-icon>
              </div>
              <span class="text-xl font-extrabold text-slate-900">VnVista</span>
            </div>

            <!-- MENU -->
            <div class="hidden md:flex items-center gap-8">
              <a routerLink="/" class="text-sm text-slate-600">Trang chủ</a>
              <a routerLink="/projects" class="text-sm text-slate-600">Dự án</a>
              <a routerLink="/about" class="text-sm text-slate-600">Về chúng tôi</a>
            </div>

            <!-- ACTION -->
            <div class="flex items-center gap-4">

             <ng-icon
              name="heroUser"
              class="user-icon"
              (click)="goLogin()"
            ></ng-icon>
              <a routerLink="/admin" class="text-sm text-slate-500">Admin</a>

            </div>

          </div>
        </div>
      </nav>

      <!-- CONTENT -->
      <main class="flex-grow">
        <router-outlet></router-outlet>
        <app-chat></app-chat>
      </main>

      <!-- FOOTER -->
      <footer class="bg-slate-50 py-10 text-center text-sm text-slate-500">
        © 2026 VnVista
      </footer>


    </div>
  `,
})
export class ClientLayoutComponent {
  constructor(private router: Router) {}
  goLogin() {
    this.router.navigate(['/login']);
  }

  @ViewChild('login') login!: Login;
}

