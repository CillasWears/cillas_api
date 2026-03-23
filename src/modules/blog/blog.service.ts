import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { BlogStatus } from './entities/blog-status.enum';
import { BlogQueryDto } from './dto/blog-query.dto';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) { }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async resolveOrCreateTags(tagNames: string[]): Promise<{ id: string }[]> {
    if (!tagNames || tagNames.length === 0) return [];

    const tags = await Promise.all(
      tagNames.map(async (name) => {
        const slug = this.generateSlug(name);
        const existingTag = await this.prisma.blogTag.findUnique({ where: { slug } });

        if (existingTag) return existingTag;

        return this.prisma.blogTag.create({
          data: { name, slug },
        });
      }),
    );

    return tags.map((tag) => ({ id: tag.id }));
  }

  async createPost(authorId: string, dto: CreatePostDto) {
    const slug = this.generateSlug(dto.title);
    const existingPost = await this.prisma.blogPost.findUnique({ where: { slug } });

    if (existingPost) {
      throw new ConflictException('A post with this title already exists');
    }

    const tags = await this.resolveOrCreateTags(dto.tags ?? []);
    const excerpt = dto.excerpt || dto.content.substring(0, 160) + '...';

    return this.prisma.blogPost.create({
      data: {
        title: dto.title,
        slug,
        content: dto.content,
        excerpt,
        featuredImage: dto.featuredImage || null,
        status: dto.status || BlogStatus.DRAFT,
        authorId,
        tags: { connect: tags },
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        tags: true,
      },
    });
  }

  async updatePost(postId: string, dto: UpdatePostDto) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id: postId },
      include: { tags: true },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    let slug = post.slug;
    if (dto.title && dto.title !== post.title) {
      slug = this.generateSlug(dto.title);
      const existingPost = await this.prisma.blogPost.findFirst({
        where: { slug, NOT: { id: postId } },
      });

      if (existingPost) {
        throw new ConflictException('A post with this title already exists');
      }
    }

    let tags = post.tags.map((tag) => ({ id: tag.id }));
    if (dto.tags) {
      await this.prisma.blogPost.update({
        where: { id: postId },
        data: { tags: { set: [] } },
      });
      tags = await this.resolveOrCreateTags(dto.tags);
    }

    const excerpt = dto.excerpt || post.excerpt;

    return this.prisma.blogPost.update({
      where: { id: postId },
      data: {
        title: dto.title || post.title,
        slug,
        content: dto.content || post.content,
        excerpt,
        featuredImage: dto.featuredImage || post.featuredImage,
        status: dto.status || post.status,
        tags: { connect: tags },
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        tags: true,
      },
    });
  }

  async deletePost(postId: string) {
    const post = await this.prisma.blogPost.findUnique({ where: { id: postId } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    await this.prisma.blogPost.delete({ where: { id: postId } });

    return { message: 'Post deleted successfully' };
  }

  async publishPost(postId: string) {
    const post = await this.prisma.blogPost.findUnique({ where: { id: postId } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.status === BlogStatus.PUBLISHED) {
      throw new BadRequestException('Post is already published');
    }

    return this.prisma.blogPost.update({
      where: { id: postId },
      data: { status: BlogStatus.PUBLISHED },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        tags: true,
      },
    });
  }

  async unpublishPost(postId: string) {
    const post = await this.prisma.blogPost.findUnique({ where: { id: postId } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.status === BlogStatus.DRAFT) {
      throw new BadRequestException('Post is already unpublished');
    }

    return this.prisma.blogPost.update({
      where: { id: postId },
      data: { status: BlogStatus.DRAFT },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        tags: true,
      },
    });
  }

  async findAllTags() {
    return this.prisma.blogTag.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findAll(query: BlogQueryDto, isAdmin = false) {
    const where: any = {};

    if (!isAdmin) {
      where.status = BlogStatus.PUBLISHED;
    } else if (query.status) {
      where.status = query.status;
    }

    if (query.tag) {
      where.tags = {
        some: {
          slug: query.tag
        }
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
          tags: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async findBySlug(slug: string, isAdmin = false) {
    const where: any = { slug };
    if (!isAdmin) {
      where.status = BlogStatus.PUBLISHED;
    }

    const post = await this.prisma.blogPost.findUnique({
      where,
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        tags: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const relatedPosts = await this.findRelatedPosts(
      post.id,
      post.tags.map(tag => tag.slug)
    );

    return {
      ...post,
      relatedPosts,
    };
  }

  async findRelatedPosts(postId: string, tagSlugs: string[], limit = 3) {
    return this.prisma.blogPost.findMany({
      where: {
        id: { not: postId },
        status: BlogStatus.PUBLISHED,
        tags: {
          some: {
            slug: { in: tagSlugs }
          }
        }
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        tags: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });
  }
}
