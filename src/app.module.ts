import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { CommunitiesController } from './communities/communities.controller';
import { CommunityRolesGuard } from './communities/community-roles.guard';

@Module({
  imports: [AuthModule],
  controllers: [CommunitiesController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    CommunityRolesGuard,
  ],
})
export class AppModule {}
