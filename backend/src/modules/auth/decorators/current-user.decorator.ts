import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { AccessJwtPayload } from '../strategies/jwt.strategy';

interface RequestWithUser extends Request {
  user: AccessJwtPayload;
}

export const CurrentUser = createParamDecorator(
  (
    data: keyof AccessJwtPayload | undefined,
    ctx: ExecutionContext,
  ): AccessJwtPayload | AccessJwtPayload[keyof AccessJwtPayload] => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    return data ? user[data] : user;
  },
);
