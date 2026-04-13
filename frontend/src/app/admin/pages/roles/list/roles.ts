import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { Role } from '../model/role.model';
import { RolesService } from '../service/roles.service';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { map, Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './roles.html',
})
export class RoleList {
  private rolesService = inject(RolesService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Role>;

  // Cấu hình các cột hiển thị cho Role
  readonly roleColumns: TableColumn<Role>[] = [
    { key: 'id', label: 'ID', type: 'text', align: 'left' },
    { key: 'name', label: 'Tên vai trò', type: 'text', align: 'left' },
    { key: 'description', label: 'Mô tả', type: 'text', align: 'left' },
    {
      key: 'permissions',
      label: 'Số lượng quyền',
      type: 'badge',
      align: 'center',
      value: (row: Role) => `${row.permissions?.length || 0} quyền`,
    },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  // Truy vấn dữ liệu phân trang từ RolesService
  listRoles: (params: { page: number; limit: number }) => Observable<PaginatedResponse<Role>> = (
    params,
  ) => this.rolesService.paginate(params);

  // Xử lý các hành động trên bảng (Thêm, Sửa, Xóa)
  handleTableAction(event: TableActionEvent<Role>) {
    switch (event.action) {
      case 'add':
        this.router.navigate(['/admin/roles/create']);
        break;

      case 'edit':
        if (event.item?.id) {
          this.router.navigate(['/admin/roles/edit', event.item.id]);
        }
        break;

      case 'delete':
        if (event.action === 'delete' && event.item) {
          ActionHelper.confirmDelete(event.item.name, () =>
            this.rolesService.remove(event.item!.id),
          ).subscribe(() => this.table?.refresh());
        }
        break;
    }
  }
}
