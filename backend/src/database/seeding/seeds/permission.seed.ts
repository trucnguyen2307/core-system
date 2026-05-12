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
import { OrderRefundController } from 'src/modules/admin/order-refunds/order-refund.controller';
import { FeedbackController } from 'src/modules/admin/feedbacks/feedback.controller';
import { ArticlesController } from 'src/modules/admin/articles/article.controller';
import { ProductImagesController } from 'src/modules/admin/product-images/product-images.controller';
import { PaymentRefundsController } from 'src/modules/admin/payment-refunds/payment-refund.controller';
import { PaymentMethodController } from 'src/modules/admin/payment-methods/payment-methods.controller';
import { LibraryController } from 'src/modules/admin/library/library.controller';
import { AdminChatController } from 'src/modules/chat/admin-chat.controller';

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
      DeliveryMethodController,
      OrderRefundController,
      FeedbackController,
      ArticlesController,
      ProductImagesController,
      PaymentRefundsController,
      PaymentMethodController,
      LibraryController,
      AdminChatController,
    ];

    const actionLabels: Record<string, string> = {
      CREATE: 'Create',
      UPDATE: 'Update',
      DELETE: 'Delete',
      LIST: 'List',
      DETAIL: 'Detail',
      SORT: 'Sort',
      BLOCK: 'Block/Unblock',
      ORDER_CONFIRM: 'Confirm',
      ORDER_CANCEL: 'Cancel',
      UPDATE_STATUS: 'Update Status',
      EXPORT: 'Export Data',
      IMPORT: 'Import Data',
    };

    const entityLabels: Record<string, string> = {
      STAFF: 'Staff',
      ROLE: 'Role',
      PERMISSION: 'Permission',
      CATEGORY: 'Category',
      PRODUCT: 'Product',
      ORDER: 'Order',
      PAYMENT: 'Payment',
      PAYMENT_METHOD: 'Payment Method',
      USER: 'User',
      DELIVERIES: 'Delivery',
      ORDER_ITEM: 'Order Item',
      DELIVERY_METHOD: 'Delivery Method',
      ORDER_REFUND: 'Order Refund',
      FEEDBACK: 'Feedback',
      ARTICLE: 'Article',
      PRODUCT_IMAGE: 'Product Image',
      PAYMENT_REFUND: 'Payment Refund',
      LIBRARY: 'Library',
    };

    const permissionsToInsert: Partial<Permission>[] = [];
    const standardActions = [
      'CREATE',
      'UPDATE',
      'DELETE',
      'LIST',
      'DETAIL',
      'SORT',
    ];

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
        const methodRef = controllerProto[methodName];
        if (!methodRef) return;

        const rawPermissions: string[] =
          this.reflector.get(PERMISSIONS_METADATA_KEY, methodRef) || [];

        rawPermissions.forEach((p) => {
          let code = p.toUpperCase();
          let action = code;

          if (standardActions.includes(code) && entity) {
            action = code;
            code = `${entity.toUpperCase()}_${code}`;
          } else if (entity && code.startsWith(`${entity.toUpperCase()}_`)) {
            action = code.replace(`${entity.toUpperCase()}_`, '');
          }

          if (code && !existingCodes.has(code)) {
            const entityName =
              entityLabels[entity?.toUpperCase()] || entity || 'System';
            const actionName = actionLabels[action] || action;

            permissionsToInsert.push({
              name: `${actionName} ${entityName}`,
              code: code,
              module: moduleName,
              description: `Allows performing ${actionName.toLowerCase()} action in ${entityName} module`,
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
        `--- [Seed] Added ${permissionsToInsert.length} new permissions.`,
      );
    } else {
      console.log('--- [Seed] No new permissions found.');
    }
  }
}
