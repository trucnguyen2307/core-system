import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@/auth/auth.service';
import { toast } from 'ngx-sonner';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  public authService = inject(AuthService);

  readonly apiUrl = environment.apiUrl;

  form = { fullName: '', phone: '', address: '' };
  passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

  showPasswordSection = false;
  showCurrentPassword = false;
  showNewPassword = false;
  loading = false;
  avatarPreview = signal<string | null>(null);

  /** Initialize component and load user profile data */
  ngOnInit() {
    this.authService.fetchClientProfile().subscribe({
      next: () => this.populateForm(),
      error: () => this.authService.redirectToLogin(),
    });
  }

  /** Map current user data to the form model */
  private populateForm() {
    const user = this.authService.currentUser();
    if (!user) return;
    this.form.fullName = user.fullName || '';
    this.form.phone = user.phone || '';
    this.form.address = user.address || '';
  }

  avatarUrl(avatar?: string | null): string {
    if (!avatar) return '';
    return avatar.startsWith('http') ? avatar.replace(/https?:\/\/localhost:3000/, environment.apiSocket) : `${environment.apiSocket}/${avatar}`;
  }

  /** Process profile updates and password changes */
  saveProfile() {
    if (!this.form.fullName.trim()) {
      toast.error('Full name is required');
      return;
    }

    const payload: any = { ...this.form };

    if (this.showPasswordSection && this.passwordForm.newPassword) {
      if (!this.passwordForm.currentPassword) {
        toast.error('Current password is required');
        return;
      }
      if (this.passwordForm.newPassword.length < 6) {
        toast.error('New password must be at least 6 characters');
        return;
      }
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      payload.currentPassword = this.passwordForm.currentPassword;
      payload.newPassword = this.passwordForm.newPassword;
      payload.confirmPassword = this.passwordForm.confirmPassword;
    }

    this.loading = true;
    this.authService.updateProfile(payload).subscribe({
      next: () => {
        this.loading = false;
        toast.success('Profile updated successfully');
        this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
        this.showPasswordSection = false;
      },
      error: (err) => {
        this.loading = false;
        toast.error(err?.error?.message || 'Failed to update profile');
      },
    });
  }

  /** Handle avatar file selection and upload */
  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 4194304) {
      toast.error('Image must be under 4MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => this.avatarPreview.set(reader.result as string);
    reader.readAsDataURL(file);

    this.authService.updateAvatar(file).subscribe({
      next: () => toast.success('Avatar updated successfully'),
      error: () => toast.error('Failed to upload avatar'),
    });
  }
}
