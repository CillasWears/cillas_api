import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
 constructor(private reflector: Reflector) { }

 canActivate(context: ExecutionContext): boolean {
  const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
   context.getHandler(),
   context.getClass(),
  ]);

  if (!requiredRoles) {
   return true;
  }

  const request = context.switchToHttp().getRequest();
  const user = request.user;

  // Check if authorization header exists
  // console.log('7. Auth header:', request.headers?.authorization);


  if (!user) {
   console.log('❌ ERROR: user is undefined - JwtAuthGuard may not be attaching it');
   throw new ForbiddenException('Missing user');
  }

  if (!user.role) {
   console.log('❌ ERROR: user.role is undefined');
   console.log('Available user properties:', Object.keys(user));
   throw new ForbiddenException('Missing user role');
  }

  const hasRole = requiredRoles.some((role) => user.role === role);
  if (!hasRole) {
   throw new ForbiddenException('Insufficient permissions');
  }

  return true;
 }
}