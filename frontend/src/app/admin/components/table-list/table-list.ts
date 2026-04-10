import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import { TableActionEvent, TableColumn } from './model/table-list.interface';

@Component({
  selector: 'app-table-list',
  standalone: true,
  imports: [CommonModule, NgIconComponent],
  templateUrl: './table-list.html',
})
export class TableListComponent {
  columns = input.required<TableColumn[]>();
  data = input.required<any[]>();
  loading = input<boolean>(false);
  totalItems = input<number>(0);

  // Pagination signals/inputs
  page = input<number>(1);
  pageSize = input<number>(10);

  actionClick = output<TableActionEvent>();

  handleAction(type: 'edit' | 'delete' | 'add', item?: any) {
    this.actionClick.emit({ action: type, item });
  }
}
