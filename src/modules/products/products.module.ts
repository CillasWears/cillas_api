import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { multerOptions } from '../../common/cloudinary/multer.config';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
 imports: [PrismaModule, MulterModule.register(multerOptions)],
 controllers: [ProductsController],
 providers: [ProductsService]
})
export class ProductsModule { }