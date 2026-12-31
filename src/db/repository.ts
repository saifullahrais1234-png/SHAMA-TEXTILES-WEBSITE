import { and, asc, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  enquiries,
  mediaUploads,
  products,
  siteSettings,
  users,
} from './schema.ts';
import type {
  CartEnquiryItem,
  CategoryItem,
  EnquiryItem,
  ProductItem,
  SiteSettings,
} from '../shared/types.ts';

export const DEFAULT_SITE_SETTINGS: Omit<SiteSettings, 'id'> = {
  brandName: 'Shama Textiles',
  tagline: 'Transform Your Home with the Beauty of Textiles.',
  announcementText:
    'Welcome to Shama Textiles – Your Destination for Beautiful Home Textiles.',
  phone: '+91 99360 26786',
  whatsappNumber: '919936026786',
  addressLine:
    'Sabri Market, 100/388, Near Badar Ali Chowk, Becon Ganj, Colonelganj, Kanpur, Uttar Pradesh – 208001',
  businessHours: 'Monday – Sunday: 10:30 AM – 8:30 PM',
  instagramUrl: '',
  facebookUrl: '',
  heroTitle: 'Welcome to Shama Textiles',
  heroSubtitle:
    'Discover Premium Bedsheets, Blankets & Home Furnishing Collections.',
  heroImageUrl: '/src/assets/images/hero_luxury_bedroom_1798733064014.jpg',
  bedsheetBannerUrl: '/src/assets/images/category_bedsheets_floral_1798733064086.jpg',
  blanketBannerUrl: '/src/assets/images/category_blankets_cozy_1798733065319.jpg',
};

export const SAMPLE_CATEGORIES = [
  {
    name: 'Premium Bedsheets',
    slug: 'premium-bedsheets',
    description:
      'King size, double, single, floral, printed, cotton, and designer bedsheets crafted for everyday comfort and graceful bedrooms.',
    imageUrl: '/src/assets/images/category_bedsheets_floral_1798733064086.jpg',
    subcategories: [
      'King Size Bedsheets',
      'Double Bedsheets',
      'Single Bedsheets',
      'Printed Bedsheets',
      'Cotton Bedsheets',
      'Designer Bedsheets',
      'Floral Bedsheets',
      'Luxury Bedsheets',
    ],
    isSample: true,
    sortOrder: 1,
  },
  {
    name: 'Blankets Collection',
    slug: 'blankets-collection',
    description:
      'Warm winter blankets, plush double and single bed blankets, and soft printed designs made for restful comfort.',
    imageUrl: '/src/assets/images/category_blankets_cozy_1798733065319.jpg',
    subcategories: [
      'Double Bed Blankets',
      'Single Bed Blankets',
      'Soft & Cozy Blankets',
      'Printed Blankets',
      'Winter Blankets',
      'Premium Blankets',
    ],
    isSample: true,
    sortOrder: 2,
  },
  {
    name: 'Curtains Collection',
    slug: 'curtains-collection',
    description:
      'Window curtains, door curtains, designer jacquard drapes, and printed curtains to elevate living and bedroom spaces.',
    imageUrl: '/src/assets/images/category_curtains_drapes_1798733064108.jpg',
    subcategories: [
      'Window Curtains',
      'Door Curtains',
      'Designer Curtains',
      'Printed Curtains',
    ],
    isSample: true,
    sortOrder: 3,
  },
  {
    name: 'Towels Collection',
    slug: 'towels-collection',
    description:
      'Absorbent combed cotton bath towels, hand towels, and coordinated towel sets for everyday freshness.',
    imageUrl: '/src/assets/images/category_towels_spa_1798733064594.jpg',
    subcategories: [
      'Bath Towels',
      'Hand Towels',
      'Cotton Towels',
      'Premium Towels',
    ],
    isSample: true,
    sortOrder: 4,
  },
  {
    name: 'Home Furnishing',
    slug: 'home-furnishing',
    description:
      'Embroidered cushion covers, quilted pillow covers, coordinated bedsheet sets, and versatile home textile essentials.',
    imageUrl: '/src/assets/images/category_cushions_furnishing_1798733066427.jpg',
    subcategories: [
      'Cushion Covers',
      'Pillow Covers',
      'Bedsheet Sets',
      'Other Home Textile Products',
    ],
    isSample: true,
    sortOrder: 5,
  },
];

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'item';
}

let seedDone = false;

export async function ensureSeeded(): Promise<void> {
  if (seedDone) return;
  try {
    await db
      .insert(siteSettings)
      .values({ id: 1, ...DEFAULT_SITE_SETTINGS })
      .onConflictDoNothing({ target: siteSettings.id });

    const existingCats = await db.select({ id: categories.id }).from(categories).limit(1);
    if (existingCats.length === 0) {
      await db
        .insert(categories)
        .values(SAMPLE_CATEGORIES)
        .onConflictDoNothing({ target: categories.slug });
    }
    seedDone = true;
  } catch (error) {
    console.error('Failed to initialize default catalog records:', error);
    throw new Error('Unable to load store defaults. Please try again later.', {
      cause: error,
    });
  }
}

export async function getOrCreateUser(uid: string, email: string, displayName: string) {
  try {
    const rows = await db
      .insert(users)
      .values({ uid, email, displayName, role: 'customer' })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName },
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database request failed. Please try again later.', { cause: error });
  }
}

export async function hasAnyAdmin(): Promise<boolean> {
  try {
    const rows = await db
      .select({ total: count() })
      .from(users)
      .where(eq(users.role, 'admin'));
    return Number(rows[0]?.total ?? 0) > 0;
  } catch (error) {
    console.error('Failed to check admin count:', error);
    throw new Error('Database request failed. Please try again later.', { cause: error });
  }
}

export async function claimFirstAdmin(uid: string, email: string, displayName: string) {
  try {
    return await db.transaction(async (tx) => {
      await tx
        .insert(users)
        .values({ uid, email, displayName, role: 'customer' })
        .onConflictDoUpdate({
          target: users.uid,
          set: { email, displayName },
        });

      const admins = await tx
        .select({ total: count() })
        .from(users)
        .where(eq(users.role, 'admin'));

      if (Number(admins[0]?.total ?? 0) > 0) {
        const current = await tx.select().from(users).where(eq(users.uid, uid)).limit(1);
        return { claimed: false, user: current[0] };
      }

      const updated = await tx
        .update(users)
        .set({ role: 'admin' })
        .where(eq(users.uid, uid))
        .returning();

      return { claimed: true, user: updated[0] };
    });
  } catch (error) {
    console.error('Claim first admin failed:', error);
    throw new Error('Database request failed. Please try again later.', { cause: error });
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  await ensureSeeded();
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    if (!rows[0]) {
      return { id: 1, ...DEFAULT_SITE_SETTINGS };
    }
    const r = rows[0];
    return {
      id: r.id,
      brandName: r.brandName,
      tagline: r.tagline,
      announcementText: r.announcementText,
      phone: r.phone,
      whatsappNumber: r.whatsappNumber,
      addressLine: r.addressLine,
      businessHours: r.businessHours,
      instagramUrl: r.instagramUrl,
      facebookUrl: r.facebookUrl,
      heroTitle: r.heroTitle,
      heroSubtitle: r.heroSubtitle,
      heroImageUrl: r.heroImageUrl,
      bedsheetBannerUrl: r.bedsheetBannerUrl,
      blanketBannerUrl: r.blanketBannerUrl,
    };
  } catch (error) {
    console.error('Failed to read site settings:', error);
    throw new Error('Unable to load store details right now.', { cause: error });
  }
}

export async function updateSiteSettings(patch: Partial<Omit<SiteSettings, 'id'>>): Promise<SiteSettings> {
  await ensureSeeded();
  try {
    const [updated] = await db
      .update(siteSettings)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(siteSettings.id, 1))
      .returning();
    return {
      id: updated.id,
      brandName: updated.brandName,
      tagline: updated.tagline,
      announcementText: updated.announcementText,
      phone: updated.phone,
      whatsappNumber: updated.whatsappNumber,
      addressLine: updated.addressLine,
      businessHours: updated.businessHours,
      instagramUrl: updated.instagramUrl,
      facebookUrl: updated.facebookUrl,
      heroTitle: updated.heroTitle,
      heroSubtitle: updated.heroSubtitle,
      heroImageUrl: updated.heroImageUrl,
      bedsheetBannerUrl: updated.bedsheetBannerUrl,
      blanketBannerUrl: updated.blanketBannerUrl,
    };
  } catch (error) {
    console.error('Failed to update site settings:', error);
    throw new Error('Unable to save store settings. Please try again.', { cause: error });
  }
}

export async function listCategories(): Promise<CategoryItem[]> {
  await ensureSeeded();
  try {
    const catRows = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    const counts = await db
      .select({
        categoryId: products.categoryId,
        total: count(),
      })
      .from(products)
      .where(eq(products.isActive, true))
      .groupBy(products.categoryId);

    const countMap = new Map<number, number>();
    for (const row of counts) {
      countMap.set(row.categoryId, Number(row.total));
    }

    return catRows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageUrl: c.imageUrl,
      subcategories: Array.isArray(c.subcategories) ? c.subcategories : [],
      isSample: c.isSample,
      sortOrder: c.sortOrder,
      productCount: countMap.get(c.id) ?? 0,
    }));
  } catch (error) {
    console.error('Failed to list categories:', error);
    throw new Error('Unable to load categories right now.', { cause: error });
  }
}

export async function createCategory(data: {
  name: string;
  description: string;
  imageUrl: string;
  subcategories: string[];
  isSample: boolean;
  sortOrder: number;
}): Promise<CategoryItem> {
  try {
    const baseSlug = slugify(data.name);
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, baseSlug))
      .limit(1);
    const finalSlug = existing.length ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const [created] = await db
      .insert(categories)
      .values({
        name: data.name,
        slug: finalSlug,
        description: data.description,
        imageUrl: data.imageUrl,
        subcategories: data.subcategories,
        isSample: data.isSample,
        sortOrder: data.sortOrder,
      })
      .returning();

    return {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      imageUrl: created.imageUrl,
      subcategories: created.subcategories,
      isSample: created.isSample,
      sortOrder: created.sortOrder,
      productCount: 0,
    };
  } catch (error) {
    console.error('Failed to create category:', error);
    throw new Error('Unable to create category. Please try again.', { cause: error });
  }
}

export async function updateCategory(
  id: number,
  patch: Partial<{
    name: string;
    description: string;
    imageUrl: string;
    subcategories: string[];
    isSample: boolean;
    sortOrder: number;
  }>,
): Promise<CategoryItem | null> {
  try {
    const [updated] = await db
      .update(categories)
      .set(patch)
      .where(eq(categories.id, id))
      .returning();
    if (!updated) return null;
    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      description: updated.description,
      imageUrl: updated.imageUrl,
      subcategories: updated.subcategories,
      isSample: updated.isSample,
      sortOrder: updated.sortOrder,
    };
  } catch (error) {
    console.error('Failed to update category:', error);
    throw new Error('Unable to update category. Please try again.', { cause: error });
  }
}

export async function deleteCategory(id: number): Promise<'deleted' | 'has_products' | 'not_found'> {
  try {
    const linked = await db
      .select({ total: count() })
      .from(products)
      .where(eq(products.categoryId, id));
    if (Number(linked[0]?.total ?? 0) > 0) {
      return 'has_products';
    }
    const deleted = await db
      .delete(categories)
      .where(eq(categories.id, id))
      .returning({ id: categories.id });
    return deleted.length > 0 ? 'deleted' : 'not_found';
  } catch (error) {
    console.error('Failed to delete category:', error);
    throw new Error('Unable to delete category. Please try again.', { cause: error });
  }
}

function mapProductRow(
  p: typeof products.$inferSelect,
  catName?: string | null,
  catSlug?: string | null,
): ProductItem {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    categoryName: catName ?? undefined,
    categorySlug: catSlug ?? undefined,
    subcategory: p.subcategory,
    description: p.description,
    fabric: p.fabric,
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    colours: Array.isArray(p.colours) ? p.colours : [],
    price: p.price !== null && p.price !== undefined ? Number(p.price) : null,
    images: Array.isArray(p.images) ? p.images : [],
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isPopular: p.isPopular,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export async function listProducts(filters?: {
  categorySlug?: string;
  subcategory?: string;
  search?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  featuredOnly?: boolean;
  newArrivalOnly?: boolean;
  popularOnly?: boolean;
  includeInactive?: boolean;
}): Promise<ProductItem[]> {
  await ensureSeeded();
  try {
    const conditions = [];
    if (!filters?.includeInactive) {
      conditions.push(eq(products.isActive, true));
    }
    if (filters?.categorySlug && filters.categorySlug !== 'all') {
      conditions.push(eq(categories.slug, filters.categorySlug));
    }
    if (filters?.subcategory && filters.subcategory !== 'all') {
      conditions.push(eq(products.subcategory, filters.subcategory));
    }
    if (filters?.featuredOnly) {
      conditions.push(eq(products.isFeatured, true));
    }
    if (filters?.newArrivalOnly) {
      conditions.push(eq(products.isNewArrival, true));
    }
    if (filters?.popularOnly) {
      conditions.push(eq(products.isPopular, true));
    }
    if (filters?.search && filters.search.trim()) {
      const pattern = `%${filters.search.trim()}%`;
      conditions.push(
        or(
          ilike(products.name, pattern),
          ilike(products.description, pattern),
          ilike(products.fabric, pattern),
          ilike(products.subcategory, pattern),
          ilike(categories.name, pattern),
        ),
      );
    }

    const orderBy =
      filters?.sort === 'price_asc'
        ? [sql`${products.price} ASC NULLS LAST`, desc(products.createdAt)]
        : filters?.sort === 'price_desc'
          ? [sql`${products.price} DESC NULLS LAST`, desc(products.createdAt)]
          : [desc(products.createdAt)];

    const rows = await db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(...orderBy);

    return rows.map((r) => mapProductRow(r.product, r.categoryName, r.categorySlug));
  } catch (error) {
    console.error('Failed to list products:', error);
    throw new Error('Unable to load products right now.', { cause: error });
  }
}

export async function getProductBySlugOrId(slugOrId: string): Promise<ProductItem | null> {
  await ensureSeeded();
  try {
    const isNumeric = /^\d+$/.test(slugOrId);
    const whereClause = isNumeric
      ? eq(products.id, Number(slugOrId))
      : eq(products.slug, slugOrId);

    const rows = await db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .limit(1);

    if (!rows[0]) return null;
    return mapProductRow(rows[0].product, rows[0].categoryName, rows[0].categorySlug);
  } catch (error) {
    console.error('Failed to get product:', error);
    throw new Error('Unable to load product details right now.', { cause: error });
  }
}

export async function createProduct(data: {
  name: string;
  categoryId: number;
  subcategory: string;
  description: string;
  fabric: string;
  sizes: string[];
  colours: string[];
  price: number | null;
  images: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isPopular: boolean;
  isActive: boolean;
}): Promise<ProductItem> {
  try {
    const baseSlug = slugify(data.name);
    const existing = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, baseSlug))
      .limit(1);
    const finalSlug = existing.length ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const [created] = await db
      .insert(products)
      .values({
        name: data.name,
        slug: finalSlug,
        categoryId: data.categoryId,
        subcategory: data.subcategory,
        description: data.description,
        fabric: data.fabric,
        sizes: data.sizes,
        colours: data.colours,
        price: data.price !== null ? data.price.toFixed(2) : null,
        images: data.images,
        isFeatured: data.isFeatured,
        isNewArrival: data.isNewArrival,
        isPopular: data.isPopular,
        isActive: data.isActive,
      })
      .returning();

    // Mark parent category as active (no longer sample) once a real product is added
    await db
      .update(categories)
      .set({ isSample: false })
      .where(eq(categories.id, data.categoryId));

    const catRow = await db
      .select()
      .from(categories)
      .where(eq(categories.id, created.categoryId))
      .limit(1);

    return mapProductRow(created, catRow[0]?.name, catRow[0]?.slug);
  } catch (error) {
    console.error('Failed to create product:', error);
    throw new Error('Unable to save product. Please try again.', { cause: error });
  }
}

export async function updateProduct(
  id: number,
  data: Partial<{
    name: string;
    categoryId: number;
    subcategory: string;
    description: string;
    fabric: string;
    sizes: string[];
    colours: string[];
    price: number | null;
    images: string[];
    isFeatured: boolean;
    isNewArrival: boolean;
    isPopular: boolean;
    isActive: boolean;
  }>,
): Promise<ProductItem | null> {
  try {
    const updatePayload: Record<string, unknown> = {
      updatedAt: new Date(),
    };
    if (data.name !== undefined) updatePayload['name'] = data.name;
    if (data.categoryId !== undefined) updatePayload['categoryId'] = data.categoryId;
    if (data.subcategory !== undefined) updatePayload['subcategory'] = data.subcategory;
    if (data.description !== undefined) updatePayload['description'] = data.description;
    if (data.fabric !== undefined) updatePayload['fabric'] = data.fabric;
    if (data.sizes !== undefined) updatePayload['sizes'] = data.sizes;
    if (data.colours !== undefined) updatePayload['colours'] = data.colours;
    if (data.price !== undefined) {
      updatePayload['price'] = data.price !== null ? data.price.toFixed(2) : null;
    }
    if (data.images !== undefined) updatePayload['images'] = data.images;
    if (data.isFeatured !== undefined) updatePayload['isFeatured'] = data.isFeatured;
    if (data.isNewArrival !== undefined) updatePayload['isNewArrival'] = data.isNewArrival;
    if (data.isPopular !== undefined) updatePayload['isPopular'] = data.isPopular;
    if (data.isActive !== undefined) updatePayload['isActive'] = data.isActive;

    const [updated] = await db
      .update(products)
      .set(updatePayload)
      .where(eq(products.id, id))
      .returning();

    if (!updated) return null;

    if (data.categoryId !== undefined) {
      await db
        .update(categories)
        .set({ isSample: false })
        .where(eq(categories.id, data.categoryId));
    }

    const catRow = await db
      .select()
      .from(categories)
      .where(eq(categories.id, updated.categoryId))
      .limit(1);

    return mapProductRow(updated, catRow[0]?.name, catRow[0]?.slug);
  } catch (error) {
    console.error('Failed to update product:', error);
    throw new Error('Unable to update product. Please try again.', { cause: error });
  }
}

export async function deleteProduct(id: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning({ id: products.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete product:', error);
    throw new Error('Unable to delete product. Please try again.', { cause: error });
  }
}

export async function createMediaUpload(data: {
  mimeType: string;
  dataBase64: string;
  filename: string;
  uploadedBy: string;
}): Promise<{ id: number; url: string }> {
  try {
    const [created] = await db
      .insert(mediaUploads)
      .values(data)
      .returning({ id: mediaUploads.id });
    return { id: created.id, url: `/api/media/${created.id}` };
  } catch (error) {
    console.error('Failed to store uploaded media:', error);
    throw new Error('Unable to upload image. Please try a smaller file.', { cause: error });
  }
}

export async function getMediaUpload(id: number) {
  try {
    const rows = await db
      .select({
        mimeType: mediaUploads.mimeType,
        dataBase64: mediaUploads.dataBase64,
        filename: mediaUploads.filename,
      })
      .from(mediaUploads)
      .where(eq(mediaUploads.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to load media upload:', error);
    throw new Error('Unable to load image.', { cause: error });
  }
}

export async function createEnquiry(data: {
  enquiryType: 'product' | 'cart' | 'contact';
  customerName: string;
  mobile: string;
  categoryName: string;
  productName: string;
  quantity: number;
  message: string;
  cartItems: CartEnquiryItem[];
}): Promise<EnquiryItem> {
  try {
    const [created] = await db
      .insert(enquiries)
      .values({
        enquiryType: data.enquiryType,
        customerName: data.customerName,
        mobile: data.mobile,
        categoryName: data.categoryName,
        productName: data.productName,
        quantity: data.quantity,
        message: data.message,
        cartItems: data.cartItems,
        status: 'new',
      })
      .returning();

    return {
      id: created.id,
      enquiryType: created.enquiryType as EnquiryItem['enquiryType'],
      customerName: created.customerName,
      mobile: created.mobile,
      categoryName: created.categoryName,
      productName: created.productName,
      quantity: created.quantity,
      message: created.message,
      cartItems: Array.isArray(created.cartItems) ? created.cartItems : [],
      status: created.status as EnquiryItem['status'],
      createdAt: created.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to save customer enquiry:', error);
    throw new Error('Unable to submit enquiry right now. Please try WhatsApp.', {
      cause: error,
    });
  }
}

export async function listEnquiries(): Promise<EnquiryItem[]> {
  try {
    const rows = await db
      .select()
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt));
    return rows.map((r) => ({
      id: r.id,
      enquiryType: r.enquiryType as EnquiryItem['enquiryType'],
      customerName: r.customerName,
      mobile: r.mobile,
      categoryName: r.categoryName,
      productName: r.productName,
      quantity: r.quantity,
      message: r.message,
      cartItems: Array.isArray(r.cartItems) ? r.cartItems : [],
      status: r.status as EnquiryItem['status'],
      createdAt: r.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to list enquiries:', error);
    throw new Error('Unable to load enquiries right now.', { cause: error });
  }
}

export async function updateEnquiryStatus(
  id: number,
  status: 'new' | 'contacted' | 'closed',
): Promise<boolean> {
  try {
    const updated = await db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, id))
      .returning({ id: enquiries.id });
    return updated.length > 0;
  } catch (error) {
    console.error('Failed to update enquiry status:', error);
    throw new Error('Unable to update enquiry status.', { cause: error });
  }
}

export async function deleteEnquiry(id: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(enquiries)
      .where(eq(enquiries.id, id))
      .returning({ id: enquiries.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete enquiry:', error);
    throw new Error('Unable to delete enquiry.', { cause: error });
  }
}
