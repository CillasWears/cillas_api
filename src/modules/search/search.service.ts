import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SearchQueryDto } from './search-query.dto';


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

@Injectable()
export class SearchService {
 constructor(private prisma: PrismaService) { }

 private sanitizeQuery(q: string): string {
  return q
   .trim()
   .replace(/[!@#$%^&*()+=\[\]{};':"\\|,.<>\/?]/g, ' ')
   .trim();
 }

 async search(query: SearchQueryDto): Promise<SearchResult> {
  const sanitized = this.sanitizeQuery(query.q);

  const [products, blogPosts] = await Promise.all([
   this.prisma.$queryRaw<any[]>`
        SELECT
          p.id,
          p.name,
          p.slug,
          p."basePrice",
          p."isActive",
          pi.url as "imageUrl",
          ts_rank(
            to_tsvector('english', coalesce(p.name, '') || ' ' || coalesce(p.description, '')),
            plainto_tsquery('english', ${sanitized})
          ) as rank
        FROM products p
        LEFT JOIN LATERAL (
          SELECT url FROM product_images
          WHERE "productId" = p.id
          ORDER BY position ASC
          LIMIT 1
        ) pi ON true
        WHERE
          p."isActive" = true
          AND (
            to_tsvector('english', coalesce(p.name, '') || ' ' || coalesce(p.description, ''))
            @@ plainto_tsquery('english', ${sanitized})
            OR p.name ILIKE ${'%' + sanitized + '%'}
          )
        ORDER BY rank DESC
        LIMIT 6
      `,
   this.prisma.$queryRaw<any[]>`
        SELECT
          bp.id,
          bp.title,
          bp.slug,
          bp.excerpt,
          bp."featuredImage",
          bp."createdAt",
          ts_rank(
            to_tsvector('english',
              coalesce(bp.title, '') || ' ' ||
              coalesce(bp.content, '') || ' ' ||
              coalesce(bp.excerpt, '')
            ),
            plainto_tsquery('english', ${sanitized})
          ) as rank
        FROM blog_posts bp
        WHERE
          bp.status = 'PUBLISHED'
          AND (
            to_tsvector('english',
              coalesce(bp.title, '') || ' ' ||
              coalesce(bp.content, '') || ' ' ||
              coalesce(bp.excerpt, '')
            ) @@ plainto_tsquery('english', ${sanitized})
            OR bp.title ILIKE ${'%' + sanitized + '%'}
          )
        ORDER BY rank DESC
        LIMIT 6
      `,
  ]);

  return {
   query: sanitized,
   products: products.map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    basePrice: p.basePrice,
    imageUrl: p.imageUrl,
   })),
   blogPosts: blogPosts.map(bp => ({
    id: bp.id,
    title: bp.title,
    slug: bp.slug,
    excerpt: bp.excerpt,
    featuredImage: bp.featuredImage,
    createdAt: bp.createdAt,
   })),
   meta: {
    productCount: products.length,
    blogPostCount: blogPosts.length,
    totalResults: products.length + blogPosts.length,
   },
  };
 }
}