import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from 'src/prisma/prisma.module';
import { NotificationsService } from './notifications.service';


@Module({
 imports: [
  ConfigModule,
  EventEmitterModule.forRoot(),
  PrismaModule,
 ],
 providers: [NotificationsService],
})
export class NotificationsModule { }