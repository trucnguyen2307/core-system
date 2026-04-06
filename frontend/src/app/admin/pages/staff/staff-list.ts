import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StaffService } from '../../staffs/staff.service';


@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './staff-list.html',
})
export class StaffListComponent implements OnInit {
  private staffService = inject(StaffService);
  
  staffs: any[] = [];
  loading = false;

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.staffService.getAllStaffs().subscribe({
      next: (res) => {
        this.staffs = res;
        this.loading = false;
      },
      error: (err) => {
        console.error('Lỗi lấy danh sách:', err);
        this.loading = false;
      }
    });
  }
}