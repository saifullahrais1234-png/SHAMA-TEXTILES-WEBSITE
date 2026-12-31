import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { CartEnquiryItem } from '../shared/types.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('customer'), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  subcategories: jsonb('subcategories').$type<string[]>().notNull().default([]),
  isSample: boolean('is_sample').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  categoryId: integer('category_id')
    .references(() => categories.id, { onDelete: 'restrict' })
    .notNull(),
  subcategory: text('subcategory').notNull().default(''),
  description: text('description').notNull().default(''),
  fabric: text('fabric').notNull().default(''),
  sizes: jsonb('sizes').$type<string[]>().notNull().default([]),
  colours: jsonb('colours').$type<string[]>().notNull().default([]),
  price: numeric('price', { precision: 10, scale: 2 }),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  isFeatured: boolean('is_featured').notNull().default(false),
  isNewArrival: boolean('is_new_arrival').notNull().default(false),
  isPopular: boolean('is_popular').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mediaUploads = pgTable('media_uploads', {
  id: serial('id').primaryKey(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  filename: text('filename').notNull(),
  uploadedBy: text('uploaded_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  enquiryType: text('enquiry_type').notNull().default('product'), // 'product' | 'cart' | 'contact'
  customerName: text('customer_name').notNull(),
  mobile: text('mobile').notNull(),
  categoryName: text('category_name').notNull().default(''),
  productName: text('product_name').notNull().default(''),
  quantity: integer('quantity').notNull().default(1),
  message: text('message').notNull().default(''),
  cartItems: jsonb('cart_items').$type<CartEnquiryItem[]>().notNull().default([]),
  status: text('status').notNull().default('new'), // 'new' | 'contacted' | 'closed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey().default(1),
  brandName: text('brand_name').notNull(),
  tagline: text('tagline').notNull(),
  announcementText: text('announcement_text').notNull(),
  phone: text('phone').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  addressLine: text('address_line').notNull(),
  businessHours: text('business_hours').notNull(),
  instagramUrl: text('instagram_url').notNull().default(''),
  facebookUrl: text('facebook_url').notNull().default(''),
  heroTitle: text('hero_title').notNull(),
  heroSubtitle: text('hero_subtitle').notNull(),
  heroImageUrl: text('hero_image_url').notNull(),
  bedsheetBannerUrl: text('bedsheet_banner_url').notNull(),
  blanketBannerUrl: text('blanket_banner_url').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
