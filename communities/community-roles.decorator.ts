import { SetMetadata } from '@nestjs/common';

export const COMMUNITY_ROLES_KEY = 'communityRoles';
export const CommunityRoles = (...roles: string[]) =>
  SetMetadata(COMMUNITY_ROLES_KEY, roles);
