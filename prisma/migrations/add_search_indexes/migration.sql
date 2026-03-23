-- Enable trigram extension for fuzzy matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Full-text search index on products
CREATE INDEX IF NOT EXISTS products_search_idx
ON products USING GIN (
  to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, ''))
);

-- Trigram index on product name for fuzzy matching
CREATE INDEX IF NOT EXISTS products_name_trgm_idx
ON products USING GIN (name gin_trgm_ops);

-- Full-text search index on blog_posts
CREATE INDEX IF NOT EXISTS blog_posts_search_idx
ON blog_posts USING GIN (
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '') || ' ' || coalesce(excerpt, ''))
);

-- Trigram index on blog post title for fuzzy matching
CREATE INDEX IF NOT EXISTS blog_posts_title_trgm_idx
ON blog_posts USING GIN (title gin_trgm_ops);