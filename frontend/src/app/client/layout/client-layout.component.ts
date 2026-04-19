import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router'; // Import cái này

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [RouterOutlet], // Thêm vào đây
  templateUrl: './client-layout.component.html',
})
export class ClientLayoutComponent {}
