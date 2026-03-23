import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
 constructor(private configService: ConfigService) {
  super({
   jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
   ignoreExpiration: false,
   secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key',
  });
  // console.log('JwtStrategy initialized with secret:', configService.get<string>('JWT_SECRET') ? 'SECRET SET' : 'SECRET MISSING');
 }

 async validate(payload: JwtPayload) {
  // console.log('✅ JwtStrategy.validate called with payload:', payload);

  // Return the user object that will be attached to request.user
  return {
   id: payload.sub,
   email: payload.email,
   role: payload.role,
  };
 }
}