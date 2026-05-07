import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { AddImageDto } from './dto/add-image.dto';
import { CloudinaryService } from '../../common/cloudinary/cloudinary.service';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private cloudinaryService: CloudinaryService
  ) { }

  /**
   * Generate a URL-friendly slug from product name
   * @param name Product name
   * @returns Generated slug
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async findAll(query: ProductQueryDto) {
    const { categoryId, minPrice, maxPrice, isActive, sortBy = 'newest', page = 1, limit = 10 } = query;
    const where: any = { isActive: true };

    if (categoryId) where.categoryId = categoryId;
    if (minPrice) where.basePrice = { gte: minPrice };
    if (maxPrice) where.basePrice = { ...where.basePrice, lte: maxPrice };
    if (isActive !== undefined) where.isActive = isActive;

    const orderBy = {
      newest: { createdAt: 'desc' as const },
      price_asc: { basePrice: 'asc' as const },
      price_desc: { basePrice: 'desc' as const }
    }[sortBy] ?? { createdAt: 'desc' as const };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          variants: true,
          images: true,
        }
      }),
      this.prisma.product.count({ where })
    ]);

    return {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async findOne(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: { images: true, variants: true, category: true }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true, category: true }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    // Check category exists
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId }
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const slug = this.generateSlug(dto.name);

    // Check for slug conflicts
    const existing = await this.prisma.product.findUnique({
      where: { slug }
    });

    if (existing) {
      throw new ConflictException('Product with this name already exists');
    }

    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        basePrice: dto.basePrice,
        slug,
        isActive: dto.isActive ?? true,
        category: { connect: { id: dto.categoryId } }
      },
      include: {
        category: true,
        variants: true
      }
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findById(id);
    let slugUpdates = {};

    if (dto.name) {
      const newSlug = this.generateSlug(dto.name);

      // Check slug conflicts excluding current product
      const slugConflict = await this.prisma.product.findFirst({
        where: { slug: newSlug, NOT: { id } }
      });

      if (slugConflict) {
        throw new ConflictException('Product with this name already exists');
      }

      slugUpdates = { slug: newSlug };
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        ...slugUpdates
      },
      include: { images: true, variants: true, category: true }
    });
  }

  async delete(id: string) {
    await this.findById(id);
    await this.prisma.product.delete({ where: { id } });
    return { message: 'Product deleted successfully' };
  }

  async createVariant(productId: string, dto: CreateVariantDto) {
    await this.findById(productId);

    // Check SKU uniqueness
    const existing = await this.prisma.productVariant.findFirst({
      where: { sku: dto.sku }
    });

    if (existing) {
      throw new ConflictException('SKU already exists');
    }

    return this.prisma.productVariant.create({
      data: {
        ...dto,
        product: { connect: { id: productId } }
      }
    });
  }

  async updateVariant(productId: string, variantId: string, dto: UpdateVariantDto) {
    const variant = await this.prisma.productVariant.findFirst({
      where: { id: variantId, productId },
      include: { product: true }
    });

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    let skuUpdates = {};
    if (dto.sku && dto.sku !== variant.sku) {
      // Check SKU uniqueness excluding current variant
      const existing = await this.prisma.productVariant.findFirst({
        where: { sku: dto.sku, NOT: { id: variantId } }
      });

      if (existing) {
        throw new ConflictException('SKU already exists');
      }

      skuUpdates = { sku: dto.sku };
    }

    return this.prisma.productVariant.update({
      where: { id: variantId },
      data: {
        ...dto,
        ...skuUpdates
      }
    });
  }

  async deleteVariant(productId: string, variantId: string) {
    const variant = await this.prisma.productVariant.findFirst({
      where: { id: variantId, productId },
      include: { product: true }
    });

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    await this.prisma.productVariant.delete({ where: { id: variantId } });
    return { message: 'Variant deleted successfully' };
  }

  async addImage(productId: string, file: Express.Multer.File, dto: AddImageDto) {
    const product = await this.findById(productId);

    // Count existing images
    const imageCount = await this.prisma.productImage.count({
      where: { productId }
    });

    if (imageCount >= 5) {
      throw new BadRequestException('Maximum of 5 images allowed per product');
    }

    // Upload to Cloudinary
    const imageUrl = await this.cloudinaryService.uploadImage(file);

    return this.prisma.productImage.create({
      data: {
        url: imageUrl,
        product: { connect: { id: productId } },
        altText: dto.altText ?? product.name,
        position: dto.position ?? imageCount
      }
    });
  }

  async deleteImage(productId: string, imageId: string) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId }
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    const publicId = this.cloudinaryService.extractPublicId(image.url);
    await this.cloudinaryService.deleteImage(publicId);
    await this.prisma.productImage.delete({ where: { id: imageId } });

    return { message: 'Image deleted successfully' };
  }
}
