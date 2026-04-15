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

  readonly roleColumns: TableColumn<Role>[] = [
    {
      key: 'sort',
      label: 'STT',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    { key: 'name', label: 'Role Name', type: 'text', align: 'center' },
    { key: 'description', label: 'Description', type: 'text', align: 'left' },
    {
      key: 'permissions',
      label: 'Permissions',
      type: 'badge',
      align: 'center',
      value: (row: Role) => `${row.permissions?.length || 0} permissions`,
    },
    { key: 'actions', label: 'Actions', type: 'action', align: 'center' },
  ];

  listRoles: (params: { page: number; limit: number }) => Observable<PaginatedResponse<Role>> = (
    params,
  ) => this.rolesService.paginate(params);

  handleTableAction(event: TableActionEvent<Role>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.rolesService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }

      case 'add':
        this.router.navigate(['/admin/roles/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/roles/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Role?',
              text: `This action cannot be undone. Delete "${item.name}"?`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.rolesService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
