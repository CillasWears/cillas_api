// common/common.module.ts
import { Module, Global } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { CombinedGuard } from './guards/combined.guard';

@Global() // Make it global so everything can use it
@Module({
 providers: [
  JwtAuthGuard,
  RolesGuard,
  CombinedGuard,
 ],
 exports: [
  JwtAuthGuard,
  RolesGuard,
  CombinedGuard,
 ],
})
export class CommonModule { }