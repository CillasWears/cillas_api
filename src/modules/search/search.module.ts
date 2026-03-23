import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
@Module({
 imports: [PrismaModule],
 controllers: [SearchController],
 providers: [SearchService],
})
export class SearchModule { }