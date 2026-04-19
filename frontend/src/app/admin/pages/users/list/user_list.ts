import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { AccountStatus, User } from '../model/user.model';
import { UserService } from '../service/user.service';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './user_list.html',
})
export class UserList {
  private userService = inject(UserService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<User>;

  readonly statusOptions = Object.values(AccountStatus);

  readonly userColumns: TableColumn<User>[] = [
    { key: 'sort', label: '#', type: 'sort', align: 'center' },
    { key: 'info', label: 'User Info', type: 'info', align: 'left' },
    {
      key: 'phone',
      label: 'Phone Number',
      type: 'text',
      align: 'center',
      value: (item) => item.phone ?? 'N/A',
    },
    { key: 'address', label: 'Address', type: 'text' },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (item: User) => item.status,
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
      key: 'createdAt',
      label: 'Joined Date',
      type: 'text',
      align: 'center',
      value: (item) => new Date(item.createdAt).toLocaleDateString('vi-VN'),
    },
    { key: 'actions', label: 'Actions', type: 'action', align: 'center' },
  ];

  listUsers: (params: any) => Observable<PaginatedResponse<User>> = (params) => {
    return this.userService.paginate(params);
  };

  handleTableAction(event: TableActionEvent<User>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.userService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
        break;
      }
      case 'add':
        this.router.navigate(['/admin/users/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/users/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete User?',
              text: `Are you sure you want to delete "${item.fullName}"?`,
            },
            () => this.userService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;

      case 'block':
        if (item?.id) {
          const isBlocked = item.status === 'blocked';
          ActionHelper.confirm(
            {
              title: isBlocked ? 'Unblock User?' : 'Block User?',
              text: `Are you sure you want to ${isBlocked ? 'unblock' : 'block'} "${item.fullName}"?`,
            },
            () => this.userService.toggleBlock(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
