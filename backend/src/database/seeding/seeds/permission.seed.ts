import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/modules/admin/permissions/permissions.entity';
import { Repository } from 'typeorm';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { Reflector } from '@nestjs/core';

import { StaffsController } from 'src/modules/admin/staffs/staffs.controller';
import { RolesController } from 'src/modules/admin/roles/roles.controller';
import { PermissionsController } from 'src/modules/admin/permissions/permissions.controller';

const PERMISSIONS_METADATA_KEY = 'permissions';

@Injectable()
export class PermissionSeed {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    private readonly discoveryService: DiscoveryService,
    private readonly metadataScanner: MetadataScanner,
    private readonly reflector: Reflector,
  ) {}

  async run(): Promise<void> {
    const existingPermissions = await this.permissionRepo.find();
    const existingCodes = new Set(existingPermissions.map((p) => p.code));

    const controllers = [
      StaffsController,
      RolesController,
      PermissionsController,
    ];

    const permissionsToInsert: Partial<Permission>[] = [];

    for (const controllerClass of controllers) {
      console.log(`Scanning controller: ${controllerClass.name}`);
      const instance = Object.create(controllerClass.prototype);
      const controllerName = controllerClass.name;
      const moduleName = controllerName
        .replace(/Controller$/, '')
        .toLowerCase();

      const ownMethodNames = Object.getOwnPropertyNames(
        controllerClass.prototype,
      ).filter((methodName) => {
        if (methodName === 'constructor') return false;
        const descriptor = Object.getOwnPropertyDescriptor(
          controllerClass.prototype,
          methodName,
        );
        return descriptor && typeof descriptor.value === 'function';
      });

      ownMethodNames.forEach((methodName) => {
        console.log(`Checking method: ${methodName}`);
        const methodRef = controllerClass.prototype[methodName];

        const permissionCodes: string[] =
          this.reflector.get(PERMISSIONS_METADATA_KEY, methodRef) || [];

        if (!Array.isArray(permissionCodes)) return;

        for (const code of permissionCodes) {
          if (!code || existingCodes.has(code)) continue;

          console.log(`Queueing permission for insertion: ${code}`);

          permissionsToInsert.push({
            name: code,
            code: code,
            module: moduleName,
            description: code,
            roles: [{ id: 1 } as any],
          });

          existingCodes.add(code);
        }
      });
    }

    if (permissionsToInsert.length > 0) {
      await this.permissionRepo.save(
        this.permissionRepo.create(permissionsToInsert),
      );
    }
  }
}
