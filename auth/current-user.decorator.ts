import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface ActiveUser {
  sub: string;
  email: string;
}

export const CurrentUser = createParamDecorator(
  (data: keyof ActiveUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as ActiveUser | undefined;
    return data ? user?.[data] : user;
  },
);
