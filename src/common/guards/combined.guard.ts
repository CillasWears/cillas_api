// common/guards/combined.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

@Injectable()
export class CombinedGuard implements CanActivate {
 constructor(
  private reflector: Reflector,
  private jwtAuthGuard: JwtAuthGuard,
  private rolesGuard: RolesGuard,
 ) { }

 async canActivate(context: ExecutionContext): Promise<boolean> {
  // First check if route is public
  const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
   context.getHandler(),
   context.getClass(),
  ]);

  if (isPublic) {
   return true;
  }

  // Run JwtAuthGuard first
  const jwtResult = await this.jwtAuthGuard.canActivate(context);
  if (!jwtResult) {
   return false;
  }

  // Then run RolesGuard
  return this.rolesGuard.canActivate(context);
 }
}