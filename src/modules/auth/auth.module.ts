import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { PrismaModule } from '../../prisma/prisma.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
 imports: [
  PassportModule.register({ defaultStrategy: 'jwt' }),
  JwtModule.registerAsync({
   inject: [ConfigService],
   useFactory: (config: ConfigService) => ({
    secret: config.get<string>('JWT_SECRET'),
    signOptions: { expiresIn: parseInt(config.get<string>('JWT_EXPIRES_IN') || '3600') },
   }),
  }),
  PrismaModule,
 ],
 controllers: [AuthController],
 providers: [AuthService, JwtStrategy],
 exports: [JwtStrategy, PassportModule],
})
export class AuthModule { }