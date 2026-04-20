import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MetadataScanner, Reflector } from '@nestjs/core';
import { Permission } from 'src/modules/admin/permissions/permissions.entity';
import { StaffsController } from 'src/modules/admin/staffs/staffs.controller';
import { RolesController } from 'src/modules/admin/roles/roles.controller';
import { PermissionsController } from 'src/modules/admin/permissions/permissions.controller';
import { CategoriesController } from 'src/modules/admin/categories/categories.controller';
import { ProductsController } from 'src/modules/admin/products/products.controller';
import { OrdersController } from 'src/modules/admin/orders/orders.controller';
import { UsersController } from 'src/modules/admin/users/user.controller';
import { PaymentsController } from 'src/modules/admin/payment/payments.controller';
import { DeliveryController } from 'src/modules/admin/deliveries/deliveries.controller';
import { OrderItemsController } from 'src/modules/admin/order-item/order-items.controller';
import { DeliveryMethodController } from 'src/modules/admin/delivery-methods/delivery-method.controller';

const PERMISSIONS_METADATA_KEY = 'permissions';
const ENTITY_METADATA_KEY = 'entity';

@Injectable()
export class PermissionSeed {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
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
      CategoriesController,
      ProductsController,
      OrdersController,
      PaymentsController,
      UsersController,
      DeliveryController,
      OrderItemsController,
      DeliveryMethodController
    ];

    const permissionsToInsert: Partial<Permission>[] = [];

    for (const controllerClass of controllers) {
      const controllerProto = controllerClass.prototype;
      const entity = this.reflector.get<string>(
        ENTITY_METADATA_KEY,
        controllerClass,
      );

      const moduleName = controllerClass.name
        .replace(/Controller$/, '')
        .toLowerCase();

      const methodNames =
        this.metadataScanner.getAllMethodNames(controllerProto);

      methodNames.forEach((methodName) => {
        if (methodName === 'constructor') return;

        const methodRef = controllerProto[methodName];

        let permissionCodes: string[] =
          this.reflector.get(PERMISSIONS_METADATA_KEY, methodRef) || [];

        if (permissionCodes.length === 0 && entity) {
          const actionMap: Record<string, string> = {
            findAll: 'LIST',
            findOne: 'DETAIL',
            create: 'CREATE',
            update: 'UPDATE',
            remove: 'DELETE',
          };

          const action = actionMap[methodName];
          if (action) {
            permissionCodes = [`${entity.toUpperCase()}_${action}`];
          }
        }

        permissionCodes.forEach((code) => {
          if (code && !existingCodes.has(code)) {
            permissionsToInsert.push({
              name: code,
              code: code,
              module: moduleName,
              description: `Quyền thực hiện ${code}`,
              roles: [{ id: 1 } as any],
            });
            existingCodes.add(code);
          }
        });
      });
    }

    if (permissionsToInsert.length > 0) {
      const newPermissions = this.permissionRepo.create(permissionsToInsert);
      await this.permissionRepo.save(newPermissions);
      console.log(
        `--- [Seed] Đã thêm mới ${permissionsToInsert.length} quyền vào hệ thống.`,
      );
    } else {
      console.log('--- [Seed] Không có quyền mới nào được phát hiện.');
    }
  }
}
