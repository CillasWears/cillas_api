import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CartController } from './cart.controller';


@Module({
 imports: [PrismaModule],
 controllers: [CartController],
 providers: [CartService, JwtAuthGuard],
 exports: [CartService],
})
export class CartModule { }