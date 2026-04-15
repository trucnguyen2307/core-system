import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class PermissionGuard {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const handler = context.getHandler();
    const controller = context.getClass();

    const entity = this.reflector.get<string>('entity', controller);

    const requiredPermissions = this.reflector.get<string[]>(
      'permissions',
      handler,
    );

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) return false;

    const userPermissions = user.permissions?.map((p) => p.code) || [];

    if (requiredPermissions && requiredPermissions.length > 0) {
      return requiredPermissions.every((p) => userPermissions.includes(p));
    }

    if (!entity) return true;

    const methodName = handler.name;

    const actionMap = {
      create: 'CREATE',
      update: 'UPDATE',
      delete: 'DELETE',
      remove: 'DELETE',
      findAll: 'LIST',
      findOne: 'DETAIL',
    };

    const action = actionMap[methodName];

    if (!action) return true;

    const permissionCode = `${entity}_${action}`;

    // === CHÈN VÀO ĐÂY ĐỂ DEBUG ===
    console.log('--- Đang kiểm tra thực thể (entity):', entity);
    console.log('--- Hành động (action):', action);
    console.log('--- Mã quyền cần có (permissionCode):', permissionCode);
    console.log('--- Danh sách quyền User đang có:', userPermissions);
    // =============================
    return userPermissions.includes(permissionCode);
  }
}
