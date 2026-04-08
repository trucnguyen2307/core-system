import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StaffService } from '../service/staff.service';
import { Staff } from '../model/staff.model';
import { NgIconsModule } from '@ng-icons/core';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule],
  templateUrl: './staff_list.html',
})
export class StaffList implements OnInit {
  private staffService = inject(StaffService);
  private cdr = inject(ChangeDetectorRef);

  // Dùng Signals để UI cập nhật tức thì
  staffs = signal<Staff[]>([]);
  loading = signal<boolean>(false);

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);

    this.staffService.getAll().subscribe({
      next: (data) => {
        this.staffs.set(data);
        this.loading.set(false);

        // Đảm bảo UI render lại ngay cả khi Zone.js gặp trục trặc
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi:', err);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
    });
  }
}
