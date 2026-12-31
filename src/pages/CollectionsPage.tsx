import { useMemo, useState } from 'react';
import { MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import type { CategoryItem, ProductItem, SiteSettings } from '../shared/types.ts';
import type { AppRoute } from '../components/Header.tsx';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/format.ts';

interface CollectionsPageProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  products: ProductItem[];
  initialCategorySlug?: string;
  title?: string;
  subtitle?: string;
  bannerUrl?: string;
  onNavigate: (next: AppRoute) => void;
}

export function CollectionsPage({
  settings,
  categories,
  products,
  initialCategorySlug = 'all',
  title = 'Our Textile Collections',
  subtitle = 'Browse bedsheets, blankets, curtains, towels, and home furnishing products available at Shama Textiles, Kanpur.',
  bannerUrl,
  onNavigate,
}: CollectionsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (selectedSubcategory !== 'all' && p.subcategory !== selectedSubcategory) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.fabric} ${p.subcategory} ${p.categoryName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price_asc') {
      return [...list].sort((a, b) => {
        if (a.price === null && b.price === null) return 0;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return a.price - b.price;
      });
    }
    if (sort === 'price_desc') {
      return [...list].sort((a, b) => {
        if (a.price === null && b.price === null) return 0;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return b.price - a.price;
      });
    }
    return list;
  }, [products, selectedCategory, selectedSubcategory, search, sort]);

  return (
    <main className="min-h-[70vh]">
      {/* Banner Header */}
      <section className="relative bg-[#0F1E3A] text-[#FAF8F4] overflow-hidden">
        {bannerUrl ? (
          <>
            <SafeImage
              src={bannerUrl}
              alt={title}
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#091326]/90 via-[#0F1E3A]/75 to-[#0F1E3A]/55"
              aria-hidden="true"
            />
          </>
        ) : null}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <p className="text-xs tracking-[0.04em] text-[#DEC896] mb-2">
            Shama Textiles · Kanpur
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FAF8F4]">
            {activeCategoryObj ? activeCategoryObj.name : title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#E9E0D2]/90 leading-relaxed">
            {activeCategoryObj ? activeCategoryObj.description : subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Controls Toolbar */}
        <div className="flex flex-col gap-4 pb-6 border-b border-[#E9E0D2]">
          <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#0F1E3A]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bedsheets, blankets, cotton, floral..."
                aria-label="Search products"
                className="w-full rounded-md border border-[#D8CBB6] bg-white pl-10 pr-4 py-2.5 text-sm text-[#0F1E3A] placeholder:text-[#0F1E3A]/40 focus:border-[#B89550] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-[#0F1E3A]/55" />
              <label htmlFor="catalogue-sort" className="text-xs font-medium text-[#0F1E3A]/70">
                Sort:
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="rounded-md border border-[#D8CBB6] bg-white px-3 py-2 text-xs font-medium text-[#0F1E3A] focus:border-[#B89550] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Interactive category filter buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSubcategory('all');
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0F1E3A] text-[#FAF8F4]'
                  : 'bg-white border border-[#E9E0D2] text-[#0F1E3A]/75 hover:border-[#B89550]'
              }`}
            >
              All Collections
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setSelectedSubcategory('all');
                }}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#0F1E3A] text-[#FAF8F4]'
                    : 'bg-white border border-[#E9E0D2] text-[#0F1E3A]/75 hover:border-[#B89550]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {activeCategoryObj && activeCategoryObj.subcategories.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
              <span className="text-[#0F1E3A]/55 font-medium">Subcategory:</span>
              <button
                type="button"
                onClick={() => setSelectedSubcategory('all')}
                className={`cursor-pointer ${
                  selectedSubcategory === 'all'
                    ? 'text-[#0F1E3A] font-semibold underline underline-offset-4 decoration-[#B89550]'
                    : 'text-[#0F1E3A]/65 hover:text-[#0F1E3A]'
                }`}
              >
                All
              </button>
              {activeCategoryObj.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`cursor-pointer ${
                    selectedSubcategory === sub
                      ? 'text-[#0F1E3A] font-semibold underline underline-offset-4 decoration-[#B89550]'
                      : 'text-[#0F1E3A]/65 hover:text-[#0F1E3A]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Results Grid */}
        {filtered.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsappNumber}
                onView={(slug) => onNavigate({ page: 'product', slug })}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-lg border border-[#E9E0D2] bg-white p-8 sm:p-12 text-center">
            <h2 className="font-serif text-3xl font-semibold text-[#0F1E3A]">
              {products.length === 0
                ? 'Catalogue Is Being Updated'
                : 'No Matching Products Found'}
            </h2>
            <p className="mt-3 text-sm text-[#0F1E3A]/70 max-w-xl mx-auto leading-relaxed">
              {products.length === 0
                ? `We only display verified available items once added by the Shama Textiles showroom team${
                    activeCategoryObj ? ` for ${activeCategoryObj.name}` : ''
                  }. Please enquire directly on WhatsApp or visit our showroom near Badar Ali Chowk, Kanpur for current designs and prices.`
                : 'Try clearing your search term or selecting a different category to view available items.'}
            </p>

            {activeCategoryObj && activeCategoryObj.subcategories.length > 0 ? (
              <p className="mt-4 text-xs text-[#0F1E3A]/55 max-w-2xl mx-auto">
                Typical styles available on enquiry: {activeCategoryObj.subcategories.join(' · ')}
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  buildGeneralWhatsAppMessage(activeCategoryObj?.name ?? 'your catalogue'),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#1F6E4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#195C3E] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </a>
              {products.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('all');
                    setSelectedSubcategory('all');
                  }}
                  className="rounded-md border border-[#D8CBB6] px-5 py-2.5 text-sm font-medium text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'admin' })}
                  className="rounded-md border border-[#D8CBB6] px-5 py-2.5 text-sm font-medium text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
                >
                  Manage Catalogue (Owner)
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
