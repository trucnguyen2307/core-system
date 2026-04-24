import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  public authService = inject(AuthService);
  private router = inject(Router);

  isEditing = false;

  // Điều khiển đổi mật khẩu
  isChangingPassword = false;
  isWaitingOtp = false;
  otpCode = '';
  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile() {
    this.authService.fetchClientProfile().subscribe({
      error: () => this.authService.redirectToLogin()
    });
  }

  toggleEdit() {
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    this.loadProfile();
  }

  // Validate thông tin cá nhân
  isDataValid(): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    const phoneRegex = /^(0[3|5|7|8|9])([0-9]{8})$/;
    const fullName = (user.fullName || '').trim();
    const phone = (user.phone || '').trim();
    const address = ((user as any).address || '').trim();
    return fullName.length >= 2 && phoneRegex.test(phone) && address.length > 0;
  }

  saveProfile() {
    if (!this.isDataValid()) return;
    const user = this.authService.currentUser();
    const updateData = {
      fullName: user?.fullName,
      phone: user?.phone,
      address: (user as any).address
    };
    this.authService.updateProfile(updateData).subscribe({
      next: (res) => {
        alert('Cập nhật thành công!');
        this.isEditing = false;
        if (res.user) this.authService.saveUser(res.user);
      },
      error: (err) => alert(err.error?.message || 'Có lỗi xảy ra!')
    });
  }

  // --- VALIDATE & LOGIC ĐỔI MẬT KHẨU ---

  isPasswordValid(): boolean {
    const p = this.passwordData;
    return (
      p.currentPassword.length >= 6 &&
      p.newPassword.length >= 6 &&
      p.newPassword === p.confirmPassword
    );
  }

  isOtpValid(): boolean {
    return /^\d{6}$/.test(this.otpCode);
  }
sendChangePasswordRequest() {
  if (!this.isPasswordValid()) return;

  this.authService.changePasswordRequest(this.passwordData).subscribe({
    next: () => {

      this.isWaitingOtp = true;
      this.otpCode = '';
      alert('Mã OTP đã được gửi đến Email của bạn!');
    },
    error: (err) => {
      this.isWaitingOtp = false;
      alert(err.error?.message || 'Lỗi gửi yêu cầu OTP');
    }
  });
}
  confirmOtpChange() {
    if (!this.isOtpValid()) return;
    const payload = {
      otp: this.otpCode,
      newPassword: this.passwordData.newPassword
    };
    this.authService.confirmChangePassword(payload).subscribe({
      next: () => {
        alert('Đổi mật khẩu thành công!');
        this.isChangingPassword = false;
        this.isWaitingOtp = false;
        this.otpCode = '';
        this.passwordData = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: (err) => alert(err.error?.message || 'Mã OTP không chính xác!')
    });
  }

  logout() {
    this.authService.clearUser();
    this.router.navigate(['/login']);
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file || file.size > 4194304) {
      alert('Vui lòng chọn ảnh hợp lệ dưới 4MB.');
      return;
    }
    this.authService.updateAvatar(file).subscribe({
      next: (res) => {
        if (res.user) this.authService.saveUser(res.user);
        alert('Cập nhật ảnh thành công!');
      },
      error: () => alert('Lỗi tải ảnh.')
    });
  }
}
