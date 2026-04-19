import { Component } from '@angular/core';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { ChatComponent } from '@client/chat/chat.component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ChatComponent],
  templateUrl: './main-layout.component.html',
})
export class MainLayoutComponent {
  // goLogin() {
  //   this.router.navigate(['/login']);
  // }
}
