import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { RolesService } from '../service/roles.service';
import { Permission } from '@admin/pages/permissions/model/permission.model';
import Swal from 'sweetalert2';
import { PermissionService } from '@admin/pages/permissions/service/permission.service';

@Component({
  selector: 'app-role-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './role_detail.html',
})
export class RoleDetail {
  private fb = inject(FormBuilder);
  private rolesService = inject(RolesService);
  private permissionService = inject(PermissionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  roleId = signal<number | string | null>(null);

  allPermissions = signal<Permission[]>([]);
  selectedPermissionIds = signal<number[]>([]);

  private readonly formModelDefaults = {
    name: '',
    description: '',
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'name',
      label: 'Role Name',
      type: 'text',
      required: true,
      placeholder: 'Admin, Staff...',
    },
    {
      key: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Describe role functions',
    },
  ]);

  form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
  });

  readonly groupedPermissions = computed(() => {
    const perms = this.allPermissions();
    const groups: { module: string; permissions: Permission[] }[] = [];
    perms.forEach((p) => {
      let group = groups.find((g) => g.module === p.module);
      if (!group) {
        group = { module: p.module, permissions: [] };
        groups.push(group);
      }
      group.permissions.push(p);
    });
    return groups.sort((a, b) => a.module.localeCompare(b.module));
  });

  constructor() {
    this.initData();
  }

  private initData() {
    this.loading.set(true);

    this.permissionService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res: any) => {
        const perms = res?.data || [];
        this.allPermissions.set(perms);

        const id = this.route.snapshot.params['id'];
        if (id) {
          this.isEdit.set(true);
          this.roleId.set(id);
          this.loadRoleDetail(id);
        } else {
          this.loading.set(false);
        }
      },
      error: (err) => {
        console.error('Permission API Error:', err);
        this.loading.set(false);
      },
    });
  }

  private loadRoleDetail(id: string) {
    this.rolesService.getById(id).subscribe({
      next: (res: any) => {
        const role = res;
        if (role) {
          this.form.patchValue({
            name: role.name,
            description: role.description,
          });

          if (role.permissions) {
            const ids = role.permissions.map((p: any) => p.id);
            this.selectedPermissionIds.set(ids);
          }
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  isPermissionChecked(id: number): boolean {
    return this.selectedPermissionIds().includes(id);
  }

  togglePermission(id: number) {
    const current = this.selectedPermissionIds();
    this.selectedPermissionIds.set(
      current.includes(id) ? current.filter((pid) => pid !== id) : [...current, id],
    );
  }

  isGroupSelected(module: string): boolean {
    const groupPerms = this.allPermissions().filter((p) => p.module === module);
    return groupPerms.length > 0 && groupPerms.every((p) => this.isPermissionChecked(p.id));
  }

  toggleGroup(module: string, event: any) {
    const isChecked = event.target.checked;
    const groupIds = this.allPermissions()
      .filter((p) => p.module === module)
      .map((p) => p.id);
    const current = this.selectedPermissionIds();
    this.selectedPermissionIds.set(
      isChecked
        ? Array.from(new Set([...current, ...groupIds]))
        : current.filter((id) => !groupIds.includes(id)),
    );
  }

  toggleAllPermissions() {
    const allIds = this.allPermissions().map((p) => p.id);
    this.selectedPermissionIds.set(
      this.selectedPermissionIds().length === allIds.length ? [] : allIds,
    );
  }

  isAllSelected(): boolean {
    return (
      this.allPermissions().length > 0 &&
      this.selectedPermissionIds().length === this.allPermissions().length
    );
  }

  onSubmit(formValue: any) {
    this.loading.set(true);
    const payload = { ...formValue, permissions: this.selectedPermissionIds() };

    const request$ = this.isEdit()
      ? this.rolesService.edit(this.roleId()!, payload)
      : this.rolesService.add(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'The operation was completed successfully',
          showConfirmButton: true,
        });
        this.router.navigate(['/admin/roles']);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Operation Failed',
          text: 'An error occurred while saving the role',
          showConfirmButton: true,
        });
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/roles']);
  }
}
