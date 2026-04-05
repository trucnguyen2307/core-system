import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { ChatComponent } from '../chat/chat.component';
@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIconsModule, ChatComponent],
  template: `
    <div class="min-h-screen bg-white flex flex-col font-sans">
      <nav class="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-slate-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16 items-center">
            <div class="flex items-center gap-2 cursor-pointer" routerLink="/">
              <div class="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center">
                <ng-icon name="heroShieldCheck" class="text-white text-xl"></ng-icon>
              </div>
              <span class="text-xl font-extrabold text-slate-900 tracking-tight">VnVista</span>
            </div>

            <div class="hidden md:flex items-center gap-8">
              <a
                routerLink="/"
                routerLinkActive="text-blue-600"
                [routerLinkActiveOptions]="{ exact: true }"
                class="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >Trang chủ</a
              >
              <a
                routerLink="/projects"
                class="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >Dự án</a
              >
              <a
                routerLink="/about"
                class="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >Về chúng tôi</a
              >
            </div>

            <div class="flex items-center gap-4">
              <a
                routerLink="/admin"
                class="text-sm font-semibold text-slate-500 hover:text-slate-900"
                >Admin</a
              >
              <button
                class="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
              >
                Liên hệ ngay
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main class="flex-grow">
        <router-outlet></router-outlet>
        <app-chat></app-chat>
      </main>

      <footer class="bg-slate-50 border-t border-slate-100 py-12">
        <div class="max-w-7xl mx-auto px-4 text-center">
          <p class="text-slate-500 text-sm">© 2026 VnVista Project. Designed by Minh Truong.</p>
        </div>
      </footer>
    </div>
  `,
})
export class ClientLayoutComponent {}
