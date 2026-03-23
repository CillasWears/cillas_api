# Cilla's Wears — Backend API

## Table of Contents
1. Overview
2. Tech Stack
3. Getting Started
4. Environment Variables
5. API Reference
6. Authentication
7. Role-Based Access Control
8. Error Handling
9. Pagination
10. Event System
11. Database Schema
12. Deployment

## 1. Overview
The Cilla's Wears Backend API powers a premium urban-African fashion e-commerce platform. It is built as a NestJS modular monolith, featuring robust e-commerce capabilities integrated with a content-rich blog platform. 

Key features:
- JWT authentication & role-based access
- Product & inventory management system
- Order processing with payment integration (Paystack)
- Blog content management
- Internal event system for notifications

Swagger documentation is available at `/api/docs` for interactive API exploration.

## 2. Tech Stack

| Technology | Purpose |
|------------|---------|
| NestJS 11 | Backend framework |
| PostgreSQL | Primary database |
| Prisma | ORM & migrations |
| JWT | Authentication |
| Paystack | Payment processing |
| Cloudinary | Image storage |
| Nodemailer | Transactional emails |
| Railway | Hosting & deployment |

## 3. Getting Started

Follow these steps to set up the development environment:

# Clone the repository
git clone <repository-url>
cd cillas

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Start development server
npm run start:dev

## 4. Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development |
| DATABASE_URL | PostgreSQL connection URL | postgresql://user:pass@localhost:5432/cillas |
| JWT_SECRET | JWT signing secret | random-secret-string |
| JWT_EXPIRES_IN | Token expiration time | 7d |
| PAYSTACK_SECRET_KEY | Paystack API secret | sk_test_******** |
| PAYSTACK_PUBLIC_KEY | Paystack API public | pk_test_******** |
| PAYSTACK_WEBHOOK_SECRET | Webhook verification secret | whsec_******** |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name | your_cloud_name |
| CLOUDINARY_API_KEY | Cloudinary API key | 1234567890 |
| CLOUDINARY_API_SECRET | Cloudinary API secret | secret_123 |
| MAIL_HOST | Email SMTP host | smtp.example.com |
| MAIL_PORT | Email SMTP port | 587 |
| MAIL_USER | Email username | user@example.com |
| MAIL_PASS | Email password | password123 |
| MAIL_FROM | Sender email | noreply@cillas.com |
| FRONTEND_URL | Frontend base URL | http://localhost:3000 |

## 5. API Reference

All endpoints require authentication unless marked "Public". API responses return JSON.

### Authentication Module
- `POST /auth/register`
  - Public endpoint for user registration
  - Request body:
    ```typescript
    {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
    }
    ```
  - Response:
    ```typescript
    {
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: 'CUSTOMER';
      };
      accessToken: string;
    }
    ```
  - Error codes: 400 (Bad Request), 409 (Conflict - email already exists)

- `POST /auth/login`
  - Public endpoint for user login
  - Request body:
    ```typescript
    {
      email: string;
      password: string;
    }
    ```
  - Response: Same as register endpoint
  - Error codes: 401 (Unauthorized), 404 (Not Found)

- `GET /auth/me`
  - Get current user profile (Bearer token required)
  - Response:
    ```typescript
    {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: 'CUSTOMER' | 'ADMIN';
    }
    ```
  - Error codes: 401 (Unauthorized)

- `POST /auth/forgot-password`
  - Public endpoint to request password reset
  - Request body:
    ```typescript
    {
      email: string;
    }
    ```
  - Response: { success: boolean }
  - Error codes: 404 (Not Found)

- `POST /auth/reset-password`
  - Public endpoint to reset password with token
  - Request body:
    ```typescript
    {
      token: string;
      newPassword: string;
    }
    ```
  - Response: { success: boolean }
  - Error codes: 400 (Bad Request), 401 (Unauthorized - invalid token)

### Users Module
- `GET /users/profile`
  - Get user profile (Bearer token required)
  - Response:
    ```typescript
    {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      addresses: {
        id: string;
        street: string;
        city: string;
        state: string;
        country: string;
        isDefault: boolean;
      }[];
    }
    ```
  - Error codes: 401 (Unauthorized)

- `PUT /users/profile`
  - Update user profile (Bearer token required)
  - Request body:
    ```typescript
    {
      firstName?: string;
      lastName?: string;
    }
    ```
  - Response: Updated profile (same as GET response)
  - Error codes: 401 (Unauthorized)

- `POST /users/address`
  - Add new shipping address (Bearer token required)
  - Request body:
    ```typescript
    {
      street: string;
      city: string;
      state: string;
      country: string;
      isDefault?: boolean;
    }
    ```
  - Response: New address object
  - Error codes: 401 (Unauthorized)

- `DELETE /users/address/:id`
  - Delete shipping address (Bearer token required)
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 404 (Not Found)

### Products Module
- `GET /products`
  - Public endpoint to list products
  - Query params:
    - category?: string
    - search?: string
    - page?: number (default: 1)
    - limit?: number (default: 12, max: 50)
  - Response:
    ```typescript
    {
      data: {
        id: string;
        name: string;
        slug: string;
        basePrice: number;
        images: {
          url: string;
          altText: string;
        }[];
      }[];
      meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }
    }
    ```
  - Error codes: None

- `GET /products/:slug`
  - Public endpoint to get product details
  - Response:
    ```typescript
    {
      id: string;
      name: string;
      slug: string;
      description: string;
      basePrice: number;
      category: {
        id: string;
        name: string;
      };
      variants: {
        id: string;
        size: string;
        color: string;
        price: number;
        inventory: number;
      }[];
      images: {
        id: string;
        url: string;
        altText: string;
      }[];
    }
    ```
  - Error codes: 404 (Not Found)

- `POST /products`
  - Admin-only endpoint to create product
  - Request body:
    ```typescript
    {
      name: string;
      description: string;
      basePrice: number;
      categoryId: string;
    }
    ```
  - Response: Created product
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 400 (Bad Request)

- `PUT /products/:id`
  - Admin-only endpoint to update product
  - Request body:
    ```typescript
    {
      name?: string;
      description?: string;
      basePrice?: number;
      categoryId?: string;
      isActive?: boolean;
    }
    ```
  - Response: Updated product
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `DELETE /products/:id`
  - Admin-only endpoint to delete product
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

### Orders Module
- `POST /orders`
  - Create order from cart (Bearer token required)
  - Request body:
    ```typescript
    {
      shippingAddressId: string;
      paymentMethod: 'PAYSTACK';
    }
    ```
  - Response:
    ```typescript
    {
      id: string;
      status: 'PENDING';
      totalAmount: number;
      items: {
        productName: string;
        variantSize: string;
        variantColor: string;
        quantity: number;
        unitPrice: number;
      }[];
      paymentReference?: string; // For Paystack
    }
    ```
  - Error codes: 401 (Unauthorized), 400 (Bad Request), 404 (Not Found)

- `GET /orders`
  - Get user's order history (Bearer token required)
  - Response:
    ```typescript
    {
      data: {
        id: string;
        status: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
        totalAmount: number;
        createdAt: string;
      }[];
      meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }
    }
    ```
  - Error codes: 401 (Unauthorized)

- `GET /orders/:id`
  - Get order details (Bearer token required)
  - Response:
    ```typescript
    {
      id: string;
      status: string;
      totalAmount: number;
      shippingAddress: {
        street: string;
        city: string;
        state: string;
        country: string;
      };
      items: {
        productName: string;
        variantSize: string;
        variantColor: string;
        quantity: number;
        unitPrice: number;
      }[];
      createdAt: string;
      updatedAt: string;
    }
    ```
  - Error codes: 401 (Unauthorized), 404 (Not Found)

- `PATCH /orders/:id/status`
  - Admin-only endpoint to update order status
  - Request body:
    ```typescript
    {
      status: 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
    }
    ```
  - Response: Updated order
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 400 (Bad Request)

- `PATCH /orders/:id/cancel`
  - Cancel order (Bearer token required, must be order owner)
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 404 (Not Found), 400 (Bad Request - if order cannot be canceled)

### Payments Module
- `POST /payments/initialize`
  - Initialize Paystack payment (Bearer token required)
  - Request body:
    ```typescript
    {
      orderId: string;
    }
    ```
  - Response:
    ```typescript
    {
      authorizationUrl: string; // Redirect user to this URL
      reference: string;
    }
    ```
  - Error codes: 401 (Unauthorized), 404 (Not Found), 400 (Bad Request)

- `POST /payments/verify`
  - Verify Paystack payment (Bearer token required)
  - Request body:
    ```typescript
    {
      reference: string;
    }
    ```
  - Response:
    ```typescript
    {
      success: boolean;
      order: {
        id: string;
        status: 'PAID';
      };
    }
    ```
  - Error codes: 401 (Unauthorized), 404 (Not Found), 400 (Bad Request)

- `POST /payments/webhook`
  - Paystack webhook endpoint (Public)
  - Handles payment verification from Paystack
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized - invalid signature)

### Blog Module
- `GET /blog`
  - Public endpoint to list published blog posts
  - Query params:
    - tag?: string
    - page?: number (default: 1)
    - limit?: number (default: 12, max: 50)
  - Response:
    ```typescript
    {
      data: {
        id: string;
        title: string;
        slug: string;
        excerpt: string;
        createdAt: string;
        tags: {
          id: string;
          name: string;
        }[];
      }[];
      meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }
    }
    ```
  - Error codes: None

- `GET /blog/admin`
  - Admin-only endpoint to list all blog posts (including drafts)
  - Response: Same as public endpoint but includes unpublished posts
  - Error codes: 401 (Unauthorized), 403 (Forbidden)

- `GET /blog/:slug`
  - Public endpoint to get blog post details
  - Response:
    ```typescript
    {
      id: string;
      title: string;
      slug: string;
      content: string;
      excerpt: string;
      status: 'PUBLISHED' | 'DRAFT';
      tags: {
        id: string;
        name: string;
      }[];
      createdAt: string;
      updatedAt: string;
    }
    ```
  - Error codes: 404 (Not Found)

- `GET /blog/tags`
  - Public endpoint to list all blog tags
  - Response:
    ```typescript
    {
      id: string;
      name: string;
      slug: string;
    }[]
    ```
  - Error codes: None

- `POST /blog`
  - Admin-only endpoint to create blog post
  - Request body:
    ```typescript
    {
      title: string;
      content: string;
      excerpt: string;
      tagIds: string[];
    }
    ```
  - Response: Created post
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 400 (Bad Request)

- `PUT /blog/:id`
  - Admin-only endpoint to update blog post
  - Request body:
    ```typescript
    {
      title?: string;
      content?: string;
      excerpt?: string;
      tagIds?: string[];
    }
    ```
  - Response: Updated post
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

### Search Module
- `GET /search`
  - Public endpoint for full-text search
  - Query params:
    - q: string (required)
    - type?: 'products' | 'blog' (default: both)
    - page?: number (default: 1)
    - limit?: number (default: 12, max: 50)
  - Response:
    ```typescript
    {
      products: {
        id: string;
        name: string;
        slug: string;
        basePrice: number;
        images: {
          url: string;
          altText: string;
        }[];
      }[];
      blogPosts: {
        id: string;
        title: string;
        slug: string;
        excerpt: string;
      }[];
      meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }
    }
    ```
  - Error codes: 400 (Bad Request - if query is missing)

### Notifications Module
- `GET /notifications`
  - Get user's notifications (Bearer token required)
  - Query params:
    - page?: number (default: 1)
    - limit?: number (default: 12, max: 50)
  - Response:
    

- `DELETE /blog/:id`
  - Admin-only endpoint to delete blog post
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `PATCH /blog/:id/publish`
  - Admin-only endpoint to publish blog post
  - Response: Updated post
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `PATCH /blog/:id/unpublish`
  - Admin-only endpoint to unpublish blog post
  - Response: Updated post
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

### Cart Module
- `GET /cart`
  - Get user's cart (Bearer token required)
  - Response:
    ```typescript
    {
      id: string;
      items: {
        id: string;
        product: {
          id: string;
          name: string;
          basePrice: number;
        };
        variant: {
          id: string;
          size: string;
          color: string;
          price: number;
        };
        quantity: number;
      }[];
    }
    ```
  - Error codes: 401 (Unauthorized)

- `POST /cart`
  - Add item to cart (Bearer token required)
  - Request body:
    ```typescript
    {
      productId: string;
      variantId: string;
      quantity: number;
    }
    ```
  - Response: Updated cart
  - Error codes: 401 (Unauthorized), 404 (Not Found)

- `PUT /cart/:itemId`
  - Update cart item quantity (Bearer token required)
  - Request body:
    ```typescript
    {
      quantity: number;
    }
    ```
  - Response: Updated cart
  - Error codes: 401 (Unauthorized), 404 (Not Found)

- `DELETE /cart/:itemId`
  - Remove item from cart (Bearer token required)
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 404 (Not Found)

- `POST /products/:id/variants`
  - Admin-only endpoint to add product variant
  - Request body:
    ```typescript
    {
      size: string;
      color: string;
      price: number;
      inventory: number;
      sku: string;
    }
    ```
  - Response: Created variant
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `PUT /products/:id/variants/:variantId`
  - Admin-only endpoint to update variant
  - Request body:
    ```typescript
    {
      size?: string;
      color?: string;
      price?: number;
      inventory?: number;
      sku?: string;
    }
    ```
  - Response: Updated variant
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `DELETE /products/:id/variants/:variantId`
  - Admin-only endpoint to delete variant
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `POST /products/:id/images`
  - Admin-only endpoint to add product image
  - Request body (multipart/form-data):
    ```typescript
    {
      file: File;
      altText?: string;
      position?: number;
    }
    ```
  - Response: Created image
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)

- `DELETE /products/:id/images/:imageId`
  - Admin-only endpoint to delete product image
  - Response: { success: boolean }
  - Error codes: 401 (Unauthorized), 403 (Forbidden), 404 (Not Found)
   








