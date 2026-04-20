import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
// Import tất cả các con bạn đã tạo
import { SectionHistoryComponent } from './components/section-history/section-history.component';
import { SectionTeamComponent } from './components/section-team/section-team.component';
import { SectionFactsComponent } from './components/section-facts/section-facts.component';
@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SectionHistoryComponent,
    SectionTeamComponent,
    SectionFactsComponent
  ],
  templateUrl: './about-page.component.html',
})
export class AboutPageComponent {
  constructor() {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0); // Luôn hiện đầu trang khi chuyển trang
    }
  }
}
