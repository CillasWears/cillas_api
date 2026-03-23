// common/guards/jwt-auth.guard.ts
import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
 constructor(private reflector: Reflector) {
  super();
 }

 canActivate(context: ExecutionContext) {
  // Check if route is public
  const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
   context.getHandler(),
   context.getClass(),
  ]);

  if (isPublic) {
   console.log('🔓 Public route - skipping authentication');
   return true;
  }

  return super.canActivate(context);
 }

 handleRequest(err: any, user: any, info: any) {

  if (err || !user) {
   console.log('🟡 Authentication failed:', err || info || 'Invalid token');
   throw err || new UnauthorizedException('Invalid token');
  }

  // console.log('🟡 Authentication successful for user:', user.email);
  return user;
 }
}