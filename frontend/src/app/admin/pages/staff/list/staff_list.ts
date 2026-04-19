import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { AccountStatus, Staff } from '../model/staff.model';
import { StaffService } from '../service/staff.service';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './staff_list.html',
})
export class StaffList {
  private staffService = inject(StaffService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Staff>;

  readonly statusOptions = Object.values(AccountStatus);

  readonly staffColumns: TableColumn<Staff>[] = [
    { key: 'sort', label: '#', type: 'sort', align: 'center' },
    { key: 'info', label: 'Employee Info', type: 'info', align: 'left' },
    { key: 'role', label: 'Role & Permissions', type: 'badge', align: 'center' },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (item: Staff) => item.status,

      statusConfig: [
        {
          value: AccountStatus.ACTIVE,
          label: 'Active',
          class: 'text-green-500',
        },
        {
          value: AccountStatus.BLOCKED,
          label: 'Blocked',
          class: 'text-red-500',
        },
        {
          value: AccountStatus.PENDING,
          label: 'Pending',
          class: 'text-yellow-500',
        },
      ],
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
      actionGuard: (item: Staff) => item.type === 'admin',
    },
  ];

  listStaffs: (params: any) => Observable<PaginatedResponse<Staff>> = (params) => {
    return this.staffService.paginate(params);
  };

  handleTableAction(event: TableActionEvent<Staff>) {
    const item = event.item;
    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.staffService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }
      case 'add':
        this.router.navigate(['/admin/staffs/create']);
        break;
      case 'edit':
        if (item?.id) this.router.navigate(['/admin/staffs/edit', item.id]);
        break;
      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete User?',
              text: `Are you sure you want to delete "${item.name}"?`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.staffService.remove(item.id),
          ).subscribe({ next: () => this.table?.refresh() });
        }
        break;
      case 'block':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: item.status === AccountStatus.ACTIVE ? 'Block Staff?' : 'Unblock Staff?',
              text: `Are you sure you want to change status for "${item.name}"?`,
              confirmButtonText: 'Confirm',
            },
            () => this.staffService.toggleBlock(item.id),
          ).subscribe({ next: () => this.table?.refresh() });
        }
        break;
    }
  }
}
