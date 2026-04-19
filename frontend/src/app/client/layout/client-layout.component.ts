import { Component, OnInit, OnDestroy, Renderer2, Inject, ViewEncapsulation } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { DOCUMENT, CommonModule } from '@angular/common';
import { NgIconsModule } from '@ng-icons/core';
import { ChatComponent } from '../chat/chat.component';

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, NgIconsModule, ChatComponent],
  template: `
    <div class="min-h-screen bg-white flex flex-col font-sans">
      <nav class="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-slate-100">
        <div class="max-w-7xl mx-auto px-4">
          <div class="flex justify-between h-16 items-center">
            <div class="flex items-center gap-2 cursor-pointer" routerLink="/">
              <div class="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center">
                <ng-icon name="heroShieldCheck" class="text-white text-xl"></ng-icon>
              </div>
              <span class="text-xl font-extrabold text-slate-900">VnVista</span>
            </div>

            <div class="hidden md:flex items-center gap-8">
              <a routerLink="/" class="text-sm text-slate-600">Trang chủ</a>
              <a routerLink="/projects" class="text-sm text-slate-600">Dự án</a>
              <a routerLink="/about" class="text-sm text-slate-600">Về chúng tôi</a>
            </div>

            <div class="flex items-center gap-4">
              <ng-icon name="heroUser" class="user-icon" (click)="goLogin()"></ng-icon>
              <a routerLink="/admin" class="text-sm text-slate-500">Admin</a>
            </div>
          </div>
        </div>
      </nav>

      <main class="flex-grow">
        <router-outlet></router-outlet>
        <app-chat></app-chat>
      </main>

      <footer class="bg-slate-50 py-10 text-center text-sm text-slate-500">© 2026 VnVista</footer>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export class ClientLayoutComponent implements OnInit, OnDestroy {
  private resources: HTMLElement[] = [];

  constructor(
    private router: Router,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}

  ngOnInit(): void {
    const cssFiles = [
      'css/bootstrap.min.css',
      'css/animate.css',
      'css/font-awesome.min.css',
      'css/ionicons.min.css',
      'css/main.css',
      'css/style.css',
      'css/responsive.css',
      'rs-plugin/css/settings.css',
      'font/flaticon.css',
    ];

    cssFiles.forEach((href) => this.injectStyle(href));
    this.injectScripts();
  }

  private injectStyle(href: string): void {
    const link = this.renderer.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.id = 'client-style';
    this.renderer.appendChild(this.document.head, link);
    this.resources.push(link);
  }

  private async injectScripts(): Promise<void> {
    const scripts = [
      'js/jquery-1.12.4.min.js',
      'js/popper.min.js',
      'js/bootstrap.min.js',
      'js/own-menu.js',
      'js/jquery.lighter.js',
      'js/jquery.magnific-popup.min.js',
      'js/owl.carousel.min.js',
      'js/lazysizes.min.js',
      'js/main.js',
    ];

    for (const src of scripts) {
      await new Promise((resolve) => {
        const script = this.renderer.createElement('script');
        script.src = src;
        script.id = 'client-script';
        script.onload = resolve;
        this.renderer.appendChild(this.document.body, script);
        this.resources.push(script);
      });
    }
  }

  goLogin(): void {
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    this.resources.forEach((el) => {
      if (el.parentNode) {
        this.renderer.removeChild(el.parentNode, el);
      }
    });
  }
}
