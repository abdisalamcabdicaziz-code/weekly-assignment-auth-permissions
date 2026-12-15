import { Body, Controller, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ActiveUser, CurrentUser } from '../auth/current-user.decorator';
import { CommunityRoles } from './community-roles.decorator';
import { CommunityRolesGuard } from './community-roles.guard';

@Controller('api/communities')
export class CommunitiesController {
  @Post()
  createCommunity(
    @CurrentUser() user: ActiveUser,
    @Body() body: { name: string; description?: string },
  ) {
    return {
      id: 'comm-1',
      name: body.name,
      description: body.description,
      createdBy: user.sub,
    };
  }

  @Patch(':id')
  @UseGuards(CommunityRolesGuard)
  @CommunityRoles('admin')
  updateCommunity(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUser,
    @Body() body: { name?: string; description?: string },
  ) {
    return {
      id,
      updatedBy: user.sub,
      ...body,
    };
  }
}
