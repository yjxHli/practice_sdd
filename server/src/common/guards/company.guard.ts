import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

/**
 * Verifies the authenticated user belongs to a company.
 * User must have companyId set.
 */
@Injectable()
export class CompanyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Not authenticated');
    }
    if (!user.companyId) {
      throw new ForbiddenException('User does not belong to any company');
    }
    return true;
  }
}
