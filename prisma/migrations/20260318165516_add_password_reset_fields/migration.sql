-- DropIndex
DROP INDEX IF EXISTS "blog_posts_title_trgm_idx";

-- DropIndex
DROP INDEX IF EXISTS "products_name_trgm_idx";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "passwordResetExpiry" TIMESTAMP(3),
ADD COLUMN     "passwordResetToken" TEXT;

-- AddForeignKey
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
