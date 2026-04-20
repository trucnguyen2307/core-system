import { AuthService } from '@/auth/auth.service';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink,CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
authService = inject(AuthService);
router = inject(Router);
  logout() {
    this.authService.clearUser();
    this.router.navigate(['/login']);
  }

}
