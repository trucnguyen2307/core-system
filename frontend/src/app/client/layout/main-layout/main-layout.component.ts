import { Component, OnInit, OnDestroy, Renderer2, Inject, inject } from '@angular/core';
import { DOCUMENT, CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { ChatComponent } from '@client/chat/chat.component';
import { QuickViewService } from '@client/components/quickview/quickview.service';
import { QuickViewComponent } from '@client/components/quickview/quickview.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    ChatComponent,
    CommonModule,
    QuickViewComponent,
  ],
  templateUrl: './main-layout.component.html',
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  // Paths map to the /public directory.
  // Files in /public are served at the root path, so we use leading slashes.
  public quickViewService = inject(QuickViewService);
  private cssAssets: string[] = [
    '/rs-plugin/css/settings.css',
    '/css/bootstrap.min.css',
    '/css/font-awesome.min.css',
    '/css/ionicons.min.css',
    '/css/main.css',
    '/css/style.css',
    '/css/responsive.css',
    '/font/flaticon.css',
  ];

  private jsAssets: string[] = ['/js/modernizr.js'];

  constructor(
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}

  ngOnInit(): void {
    this.loadStyles();
    this.loadScripts();
  }

  ngOnDestroy(): void {
    this.removeThemeAssets();
  }

  private loadStyles(): void {
    this.cssAssets.forEach((href) => {
      if (!this.document.querySelector(`link[href="${href}"]`)) {
        const link = this.renderer.createElement('link');
        this.renderer.setAttribute(link, 'rel', 'stylesheet');
        this.renderer.setAttribute(link, 'href', href);
        this.renderer.setAttribute(link, 'class', 'client-theme-asset');
        this.renderer.appendChild(this.document.head, link);
      }
    });
  }

  private loadScripts(): void {
    this.jsAssets.forEach((src) => {
      if (!this.document.querySelector(`script[src="${src}"]`)) {
        const script = this.renderer.createElement('script');
        this.renderer.setAttribute(script, 'src', src);
        this.renderer.setAttribute(script, 'type', 'text/javascript');
        script.async = false;
        this.renderer.setAttribute(script, 'class', 'client-theme-asset');
        this.renderer.appendChild(this.document.body, script);
      }
    });
  }

  private removeThemeAssets(): void {
    const elements = this.document.querySelectorAll('.client-theme-asset');
    elements.forEach((el) => el.remove());
  }
}
