import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
 constructor(private categoriesService: CategoriesService) { }

 @Public()
 @Get()
 @ApiOperation({ summary: 'Get all categories' })
 @ApiResponse({ status: 200, description: 'Array of categories' })
 findAll() {
  return this.categoriesService.findAll();
 }

 @Post()
 @UseGuards(JwtAuthGuard, RolesGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Create new category (Admin only)' })
 @ApiResponse({ status: 201, description: 'Category created' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 403, description: 'Forbidden (requires ADMIN role)' })
 @ApiResponse({ status: 409, description: 'Category name already exists' })
 create(@Body() dto: CreateCategoryDto) {
  return this.categoriesService.create(dto);
 }

 @Delete(':id')
 @UseGuards(JwtAuthGuard, RolesGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Delete category (Admin only)' })
 @ApiResponse({ status: 200, description: 'Category deleted' })
 @ApiResponse({ status: 400, description: 'Cannot delete category with products' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 403, description: 'Forbidden (requires ADMIN role)' })
 @ApiResponse({ status: 404, description: 'Category not found' })
 delete(@Param('id') id: string) {
  return this.categoriesService.delete(id);
 }
}