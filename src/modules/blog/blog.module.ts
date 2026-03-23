import { Module } from '@nestjs/common';
import { BlogController } from './blog.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { BlogService } from './blog.service';

@Module({
 imports: [PrismaModule],
 controllers: [BlogController],
 providers: [BlogService],
 exports: [BlogService],
})
export class BlogModule { }