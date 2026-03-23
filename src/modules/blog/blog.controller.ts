import { Controller, Post, Body, UseGuards, Get, Param, Put, Delete, Patch, Query } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { BlogQueryDto } from './dto/blog-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
 constructor(private readonly blogService: BlogService) { }

 @Post()
 @UseGuards(JwtAuthGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Create a new blog post' })
 @ApiResponse({ status: 201, description: 'Post created successfully' })
 @ApiResponse({ status: 409, description: 'Post title already exists' })
 async createPost(
  @CurrentUser() user: { id: string },
  @Body() dto: CreatePostDto,
 ) {
  return this.blogService.createPost(user.id, dto);
 }

 @Put(':id')
 @UseGuards(JwtAuthGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Update a blog post' })
 @ApiResponse({ status: 200, description: 'Post updated successfully' })
 @ApiResponse({ status: 404, description: 'Post not found' })
 async updatePost(@Param('id') id: string, @Body() dto: UpdatePostDto) {
  return this.blogService.updatePost(id, dto);
 }

 @Delete(':id')
 @UseGuards(JwtAuthGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Delete a blog post' })
 @ApiResponse({ status: 200, description: 'Post deleted successfully' })
 @ApiResponse({ status: 404, description: 'Post not found' })
 async deletePost(@Param('id') id: string) {
  return this.blogService.deletePost(id);
 }

 @Patch(':id/publish')
 @UseGuards(JwtAuthGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Publish a blog post' })
 @ApiResponse({ status: 200, description: 'Post published successfully' })
 @ApiResponse({ status: 400, description: 'Post is already published' })
 async publishPost(@Param('id') id: string) {
  return this.blogService.publishPost(id);
 }

 @Patch(':id/unpublish')
 @UseGuards(JwtAuthGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Unpublish a blog post' })
 @ApiResponse({ status: 200, description: 'Post unpublished successfully' })
 @ApiResponse({ status: 400, description: 'Post is already unpublished' })
 async unpublishPost(@Param('id') id: string) {
  return this.blogService.unpublishPost(id);
 }

 @Public()
 @Get('tags')
 @ApiOperation({ summary: 'Get all blog tags' })
 @ApiResponse({ status: 200, description: 'List of all tags' })
 async findAllTags() {
  return this.blogService.findAllTags();
 }

 @Public()
 @Get()
 @ApiOperation({ summary: 'Get paginated blog posts' })
 @ApiResponse({ status: 200, description: 'Paginated list of published posts' })
 async findAll(@Query() query: BlogQueryDto) {
  return this.blogService.findAll(query, false);
 }

 @Get('admin')
 @UseGuards(JwtAuthGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: '[ADMIN] Get paginated blog posts with all statuses' })
 @ApiResponse({ status: 200, description: 'Paginated list of all posts' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 403, description: 'Forbidden' })
 async adminFindAll(@Query() query: BlogQueryDto) {
  return this.blogService.findAll(query, true);
 }

 @Public()
 @Get(':slug')
 @ApiOperation({ summary: 'Get a blog post by slug' })
 @ApiResponse({ status: 200, description: 'Post details with related posts' })
 @ApiResponse({ status: 404, description: 'Post not found' })
 async findBySlug(@Param('slug') slug: string) {
  return this.blogService.findBySlug(slug, false);
 }
}
