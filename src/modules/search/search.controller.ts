import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SearchQueryDto } from './search-query.dto';
import { SearchService } from './search.service';
import { Public } from 'src/common/decorators/public.decorator';

export interface SearchResult {
 query: string;
 products: {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  imageUrl: string | null;
 }[];
 blogPosts: {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: string | null;
  createdAt: Date;
 }[];
 meta: {
  productCount: number;
  blogPostCount: number;
  totalResults: number;
 };
}

@ApiTags('Search')
@Controller('search')
export class SearchController {
 constructor(private readonly searchService: SearchService) { }

 @Public()
 @Get()
 @ApiOperation({ summary: 'Search products and blog posts' })
 @ApiResponse({ status: 200, description: 'Search results' })
 @ApiResponse({ status: 400, description: 'Bad request if query is too short' })
 async search(@Query() query: SearchQueryDto): Promise<SearchResult> {
  return this.searchService.search(query);
 }
}