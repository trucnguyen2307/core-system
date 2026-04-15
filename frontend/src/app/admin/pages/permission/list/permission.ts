import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { PaginatedResponse } from '@models/pagination-model';
import { Permission } from '../model/permission.model';
import { PermissionService } from '../service/permission.service';

@Component({
  selector: 'app-permission-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './permission.html',
})
export class PermissionList {
  private permissionService = inject(PermissionService);

  readonly permissionColumns: TableColumn<Permission>[] = [
    { key: 'id', label: 'ID', type: 'text', align: 'left' },
    { key: 'name', label: 'Role Name', type: 'text', align: 'left' },
    { key: 'code', label: 'Mã quyền', type: 'text', align: 'left' },
    { key: 'module', label: 'Tính năng', type: 'text', align: 'left' },
    { key: 'description', label: 'Mô tả', type: 'text', align: 'left' },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  fetchPermissions: (params: {
    page: number;
    limit: number;
  }) => Observable<PaginatedResponse<Permission>> = (params) =>
    this.permissionService.paginate(params);

  handleTableAction(event: TableActionEvent<Permission>) {
    if (event.action === 'edit') {
      console.log('Sửa quyền:', event.item);
    } else if (event.action === 'delete') {
      console.log('Xóa quyền:', event.item);
    } else if (event.action === 'add') {
      console.log('Mở modal thêm mới quyền');
    }
  }
}
