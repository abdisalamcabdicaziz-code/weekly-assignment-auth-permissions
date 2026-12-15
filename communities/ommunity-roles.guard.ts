import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { COMMUNITY_ROLES_KEY } from './community-roles.decorator';

@Injectable()
export class CommunityRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      COMMUNITY_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.sub;
    const communityId = request.params?.id;

    // Replace with your database membership lookup for (userId, communityId)
    const roleForCommunity: string | undefined =
      request.communityMembershipRole;

    if (!userId || !roleForCommunity || !requiredRoles.includes(roleForCommunity)) {
      throw new ForbiddenException(
        `Only community admins can perform this action on community ${communityId}`,
      );
    }

    return true;
  }
}
