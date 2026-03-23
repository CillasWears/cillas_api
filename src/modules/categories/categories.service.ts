import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
 constructor(private prisma: PrismaService) { }

 private generateSlug(name: string): string {
  return name
   .toLowerCase()
   .replace(/[^\w\s-]/g, '')
   .replace(/\s+/g, '-')
   .replace(/-+/g, '-')
   .trim();
 }

 async findAll() {
  return this.prisma.category.findMany({
   orderBy: { name: 'asc' },
  });
 }

 async create(dto: CreateCategoryDto) {
  const slug = this.generateSlug(dto.name);

  const existingCategory = await this.prisma.category.findFirst({
   where: {
    OR: [
     { name: dto.name },
     { slug }
    ]
   }
  });

  if (existingCategory) {
   throw new ConflictException('Category already exists');
  }

  return this.prisma.category.create({
   data: {
    name: dto.name,
    slug
   }
  });
 }

 async delete(categoryId: string) {
  const category = await this.prisma.category.findUnique({
   where: { id: categoryId }
  });

  if (!category) {
   throw new NotFoundException('Category not found');
  }

  const productCount = await this.prisma.product.count({
   where: { categoryId }
  });

  if (productCount > 0) {
   throw new BadRequestException(
    'Cannot delete category with existing products. Reassign or delete products first.'
   );
  }

  await this.prisma.category.delete({
   where: { id: categoryId }
  });

  return { message: 'Category deleted successfully' };
 }
}