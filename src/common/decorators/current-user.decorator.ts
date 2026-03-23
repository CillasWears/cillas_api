import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../../modules/auth/interfaces/jwt-payload.interface';

export const CurrentUser = createParamDecorator(
 (data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  // Ensure user object has all expected fields from JWT payload
  if (request.user && !request.user.id) {
   request.user = {
    id: request.user.id || request.user.sub,
    email: request.user.email,
    role: request.user.role
   };
  }
  return request.user;
 },
);