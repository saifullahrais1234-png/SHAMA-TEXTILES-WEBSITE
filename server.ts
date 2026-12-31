import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import {
  claimFirstAdmin,
  createCategory,
  createEnquiry,
  createMediaUpload,
  createProduct,
  deleteCategory,
  deleteEnquiry,
  deleteProduct,
  getMediaUpload,
  getOrCreateUser,
  getProductBySlugOrId,
  getSiteSettings,
  hasAnyAdmin,
  listCategories,
  listEnquiries,
  listProducts,
  updateCategory,
  updateEnquiryStatus,
  updateProduct,
  updateSiteSettings,
} from './src/db/repository.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// SEO sitemap & robots.txt
app.get('/sitemap.xml', async (_req, res) => {
  try {
    const baseUrl = (process.env['APP_URL'] || 'http://localhost:3000').replace(/\/$/, '');
    const productRows = await listProducts();
    const urls = [
      `${baseUrl}/`,
      `${baseUrl}/collections`,
      `${baseUrl}/bedsheets`,
      `${baseUrl}/blankets`,
      `${baseUrl}/about`,
      `${baseUrl}/contact`,
      ...productRows.map((p) => `${baseUrl}/product/${encodeURIComponent(p.slug)}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    res.status(500).send('');
  }
});

// Media serving endpoint (persistent uploads from PostgreSQL)
app.get('/api/media/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid media id.' });
    return;
  }
  try {
    const item = await getMediaUpload(id);
    if (!item) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    const buffer = Buffer.from(item.dataBase64, 'base64');
    res.setHeader('Content-Type', item.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buffer);
  } catch (error) {
    console.error('Media serve error:', error);
    res.status(500).json({ error: 'Unable to load image.' });
  }
});

// Public Storefront Routes
app.get('/api/settings', async (_req, res) => {
  try {
    const settings = await getSiteSettings();
    res.json({ settings });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load settings.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const rows = await listCategories();
    res.json({ categories: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load categories.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const sortParam = req.query['sort'];
    const sort =
      sortParam === 'price_asc' || sortParam === 'price_desc' ? sortParam : 'newest';

    const rows = await listProducts({
      categorySlug: typeof req.query['category'] === 'string' ? req.query['category'] : undefined,
      subcategory:
        typeof req.query['subcategory'] === 'string' ? req.query['subcategory'] : undefined,
      search: typeof req.query['q'] === 'string' ? req.query['q'] : undefined,
      sort,
      featuredOnly: req.query['featured'] === 'true',
      newArrivalOnly: req.query['newArrival'] === 'true',
      popularOnly: req.query['popular'] === 'true',
    });
    res.json({ products: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load products.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/products/:slugOrId', async (req, res) => {
  try {
    const product = await getProductBySlugOrId(req.params.slugOrId);
    if (!product || !product.isActive) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load product.';
    res.status(500).json({ error: message });
  }
});

const enquirySchema = z.object({
  enquiryType: z.enum(['product', 'cart', 'contact']).default('product'),
  customerName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  mobile: z
    .string()
    .trim()
    .min(10, 'Please enter a valid 10-digit mobile number.')
    .max(20)
    .regex(/^[+\d\s\-()]+$/, 'Mobile number contains invalid characters.'),
  categoryName: z.string().trim().max(120).optional().default(''),
  productName: z.string().trim().max(180).optional().default(''),
  quantity: z.coerce.number().int().min(1).max(10000).optional().default(1),
  message: z.string().trim().max(2000).optional().default(''),
  cartItems: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        name: z.string().max(180),
        size: z.string().max(80).default(''),
        colour: z.string().max(80).default(''),
        quantity: z.number().int().min(1).max(10000),
        price: z.number().nullable(),
      }),
    )
    .optional()
    .default([]),
});

app.post('/api/enquiries', async (req, res) => {
  const parsed = enquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Please check your enquiry details.',
    });
    return;
  }
  try {
    const created = await createEnquiry(parsed.data);
    res.status(201).json({ enquiry: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to submit enquiry.';
    res.status(500).json({ error: message });
  }
});

// Authenticated Admin Profile & First-Owner Claim
app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const displayName = req.user!.name ?? '';
    const userRow = await getOrCreateUser(uid, email, displayName);
    const anyAdmin = await hasAnyAdmin();

    const adminEmailsEnv = (process.env['ADMIN_EMAILS'] ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const isAllowlisted =
      Boolean(email) && adminEmailsEnv.includes(email.toLowerCase());

    res.json({
      profile: {
        uid: userRow.uid,
        email: userRow.email,
        displayName: userRow.displayName,
        role: userRow.role === 'admin' || isAllowlisted ? 'admin' : 'customer',
        canClaimOwnership: !anyAdmin && userRow.role !== 'admin',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load profile.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/admin/claim', requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await claimFirstAdmin(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );
    if (!result.claimed && result.user?.role !== 'admin') {
      res.status(403).json({
        error: 'An administrator has already been configured for this store.',
      });
      return;
    }
    res.json({
      profile: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        role: 'admin',
        canClaimOwnership: false,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to claim admin access.';
    res.status(500).json({ error: message });
  }
});

// Admin Media Upload
const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  dataUrl: z.string().min(20),
});

app.post('/api/admin/upload', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const parsed = uploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid image upload payload.' });
    return;
  }

  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    parsed.data.dataUrl,
  );
  if (!match) {
    res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
    return;
  }
  const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  const dataBase64 = match[2];
  const approxBytes = (dataBase64.length * 3) / 4;
  if (approxBytes > 3.5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be smaller than 3.5 MB after compression.' });
    return;
  }

  try {
    const uploaded = await createMediaUpload({
      mimeType,
      dataBase64,
      filename: parsed.data.filename,
      uploadedBy: req.user!.uid,
    });
    res.status(201).json(uploaded);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed.';
    res.status(500).json({ error: message });
  }
});

// Admin Categories CRUD
const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional().default(''),
  imageUrl: z.string().trim().max(500).optional().default(''),
  subcategories: z.array(z.string().trim().min(1).max(80)).optional().default([]),
  isSample: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(10),
});

app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid category data.' });
    return;
  }
  try {
    const created = await createCategory(parsed.data);
    res.status(201).json({ category: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create category.';
    res.status(500).json({ error: message });
  }
});

app.put('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid category id.' });
    return;
  }
  const parsed = categorySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid category data.' });
    return;
  }
  try {
    const updated = await updateCategory(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ category: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update category.';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid category id.' });
    return;
  }
  try {
    const outcome = await deleteCategory(id);
    if (outcome === 'has_products') {
      res.status(409).json({
        error: 'Move or delete products in this category before removing it.',
      });
      return;
    }
    if (outcome === 'not_found') {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete category.';
    res.status(500).json({ error: message });
  }
});

// Admin Products CRUD
const safeImageUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (url) =>
      url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://'),
    'Image URL must start with / or https://',
  );

const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required.').max(160),
  categoryId: z.coerce.number().int().positive('Please select a category.'),
  subcategory: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().max(2500).optional().default(''),
  fabric: z.string().trim().max(200).optional().default(''),
  sizes: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  colours: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  price: z
    .union([z.number().nonnegative().max(10000000), z.null(), z.literal('')])
    .optional()
    .transform((v) => (v === '' || v === undefined ? null : v)),
  images: z.array(safeImageUrl).max(12).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isPopular: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

app.get('/api/admin/products', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await listProducts({ includeInactive: true });
    res.json({ products: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load products.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid product details.' });
    return;
  }
  try {
    const created = await createProduct({
      ...parsed.data,
      price: parsed.data.price ?? null,
    });
    res.status(201).json({ product: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add product.';
    res.status(500).json({ error: message });
  }
});

app.put('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product id.' });
    return;
  }
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid product details.' });
    return;
  }
  try {
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update product.';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product id.' });
    return;
  }
  try {
    const ok = await deleteProduct(id);
    if (!ok) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete product.';
    res.status(500).json({ error: message });
  }
});

// Admin Enquiries
app.get('/api/admin/enquiries', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await listEnquiries();
    res.json({ enquiries: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load enquiries.';
    res.status(500).json({ error: message });
  }
});

const statusSchema = z.object({
  status: z.enum(['new', 'contacted', 'closed']),
});

app.put('/api/admin/enquiries/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid enquiry id.' });
    return;
  }
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  try {
    const ok = await updateEnquiryStatus(id, parsed.data.status);
    if (!ok) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update enquiry.';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/admin/enquiries/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid enquiry id.' });
    return;
  }
  try {
    const ok = await deleteEnquiry(id);
    if (!ok) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete enquiry.';
    res.status(500).json({ error: message });
  }
});

// Admin Site Settings (Banners, Contact, Social Links)
const optionalSocialUrl = z
  .string()
  .trim()
  .max(400)
  .refine(
    (v) => v === '' || v.startsWith('https://') || v.startsWith('http://'),
    'Social URL must start with https://',
  );

const settingsSchema = z.object({
  brandName: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().max(200).optional(),
  announcementText: z.string().trim().max(240).optional(),
  phone: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().regex(/^\d{10,15}$/, 'Use digits only with country code, e.g. 919936026786').optional(),
  addressLine: z.string().trim().max(400).optional(),
  businessHours: z.string().trim().max(200).optional(),
  instagramUrl: optionalSocialUrl.optional(),
  facebookUrl: optionalSocialUrl.optional(),
  heroTitle: z.string().trim().max(140).optional(),
  heroSubtitle: z.string().trim().max(260).optional(),
  heroImageUrl: safeImageUrl.optional(),
  bedsheetBannerUrl: safeImageUrl.optional(),
  blanketBannerUrl: safeImageUrl.optional(),
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid settings.' });
    return;
  }
  try {
    const updated = await updateSiteSettings(parsed.data);
    res.json({ settings: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update settings.';
    res.status(500).json({ error: message });
  }
});

// Vite dev middleware vs static production serving
const isProduction = process.env['NODE_ENV'] === 'production';

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Shama Textiles server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
