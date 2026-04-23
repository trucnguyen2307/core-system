import { Component } from '@angular/core';
import { InstagramComponent } from '@client/components/instagram/instagram.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [InstagramComponent],
  templateUrl: './footer.component.html',
})
export class FooterComponent {}
