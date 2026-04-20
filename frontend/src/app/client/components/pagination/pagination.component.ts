import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ul class="pagination">
      <li [class.disabled]="currentPage === 1">
        <a href="javascript:void(0)" (click)="onPageChange(currentPage - 1)"> < </a>
      </li>

      @for (page of getPages(); track page) {
        <li [class.active]="page === currentPage">
          <a href="javascript:void(0)" (click)="onPageChange(page)">{{ page }}</a>
        </li>
      }

      <li [class.disabled]="currentPage === totalPages">
        <a href="javascript:void(0)" (click)="onPageChange(currentPage + 1)"> > </a>
      </li>
    </ul>
  `,
})
export class PaginationComponent {
  @Input() currentPage = 1;
  @Input() totalPages = 1;
  @Output() pageChange = new EventEmitter<number>();

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.pageChange.emit(page);
    }
  }

  // Helper để tạo danh sách số trang [1, 2, 3...]
  getPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
