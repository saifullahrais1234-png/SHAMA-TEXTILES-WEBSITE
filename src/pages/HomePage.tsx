import { ArrowRight, MessageCircle, MapPin, Phone } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import type { CategoryItem, ProductItem, SiteSettings } from '../shared/types.ts';
import type { AppRoute } from '../components/Header.tsx';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/format.ts';

interface HomePageProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  products: ProductItem[];
  onNavigate: (next: AppRoute) => void;
}

const BEDSHEET_STYLES = [
  'Floral printed bedsheets',
  'Modern geometric bedsheets',
  'Traditional Indian designs',
  'Premium cotton bedsheets',
  'Elegant designer bedsheets',
  'Bedsheet and pillow cover sets',
];

const BLANKET_STYLES = [
  'Soft winter blankets',
  'Double bed blankets',
  'Single bed blankets',
  'Premium printed blankets',
  'Cozy home blankets',
  'Layered seasonal blankets',
];

export function HomePage({
  settings,
  categories,
  products,
  onNavigate,
}: HomePageProps) {
  const featured = products.filter((p) => p.isFeatured);
  const newArrivals = products.filter((p) => p.isNewArrival);
  const popular = products.filter((p) => p.isPopular);
  const showcaseProducts =
    featured.length > 0
      ? featured.slice(0, 8)
      : products.slice(0, 8);

  const bedsheetsCat = categories.find((c) => c.slug === 'premium-bedsheets');
  const blanketsCat = categories.find((c) => c.slug === 'blankets-collection');

  const bedsheetProducts = products
    .filter((p) => p.categorySlug === 'premium-bedsheets')
    .slice(0, 4);
  const blanketProducts = products
    .filter((p) => p.categorySlug === 'blankets-collection')
    .slice(0, 4);

  const heroWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildGeneralWhatsAppMessage(),
  );

  return (
    <main>
      {/* 1. Full-Width Luxury Hero Banner */}
      <section className="relative min-h-[76vh] flex items-center overflow-hidden bg-[#0F1E3A]">
        <SafeImage
          src={settings.heroImageUrl}
          alt="Luxury bedroom dressed in royal navy bedsheets and plush cream winter blanket at Shama Textiles Kanpur"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#091326]/90 via-[#0F1E3A]/68 to-[#0F1E3A]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-sm tracking-[0.04em] text-[#DEC896] mb-3 font-medium">
              Near Badar Ali Chowk · Becon Ganj, Kanpur
            </p>
            <h1 className="font-serif text-[clamp(2.6rem,5.2vw,4.3rem)] font-semibold leading-[1.08] text-[#FAF8F4]">
              {settings.heroTitle}
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#F4EFE6]/90 max-w-xl">
              {settings.heroSubtitle}
            </p>
            <p className="mt-2 font-serif italic text-lg text-[#DEC896]/95">
              “Comfort, Quality &amp; Elegance in Every Thread.”
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'collections' })}
                className="inline-flex items-center gap-2 rounded-md bg-[#C9AB6B] px-6 py-3 text-sm font-semibold text-[#0F1E3A] transition-colors hover:bg-[#DEC896] whitespace-nowrap cursor-pointer"
              >
                <span>Shop Collection</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'bedsheets' })}
                className="inline-flex items-center gap-2 rounded-md border border-[#FAF8F4]/50 bg-transparent px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
              >
                <span>Explore Products</span>
              </button>
              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#DEC896]/40 bg-[#0F1E3A]/45 px-5 py-3 text-sm font-medium text-[#DEC896] backdrop-blur-sm transition-colors hover:bg-[#1F6E4A] hover:border-[#1F6E4A] hover:text-white whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#9C7C3C] mb-1.5">
              Curated Showroom Departments
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1E3A]">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'collections' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1E3A] hover:text-[#9C7C3C] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onNavigate({ page: 'collections', categorySlug: cat.slug })
              }
              className={`group flex flex-col text-left bg-white border border-[#E9E0D2] rounded-lg overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-[#C9AB6B] cursor-pointer ${
                idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div
                className={`relative w-full overflow-hidden bg-[#F4EFE6] ${
                  idx === 0 ? 'aspect-[16/9] lg:aspect-[21/10]' : 'aspect-[4/3]'
                }`}
              >
                <SafeImage
                  src={cat.imageUrl}
                  alt={`${cat.name} at Shama Textiles Kanpur`}
                  fallbackLabel={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-2xl font-semibold text-[#0F1E3A] group-hover:text-[#9C7C3C] transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-[#0F1E3A]/55 whitespace-nowrap shrink-0">
                    {cat.productCount && cat.productCount > 0
                      ? `${cat.productCount} ${cat.productCount === 1 ? 'product' : 'products'}`
                      : cat.isSample
                        ? 'Sample category'
                        : 'Enquiry open'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#0F1E3A]/70 leading-relaxed line-clamp-2">
                  {cat.description}
                </p>
                {cat.subcategories.length > 0 ? (
                  <p className="mt-3 text-xs text-[#0F1E3A]/55">
                    {cat.subcategories.slice(0, 4).join(' · ')}
                  </p>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Bedsheet Collection */}
      <section className="bg-[#F4EFE6] border-y border-[#E9E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 overflow-hidden rounded-lg bg-[#E9E0D2] min-h-[300px]">
              <SafeImage
                src={settings.bedsheetBannerUrl}
                alt="Floral printed cotton king size bedsheets at Shama Textiles Kanpur"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.04em] text-[#9C7C3C] mb-2">
                Featured Bedsheet Collection
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0F1E3A] leading-[1.1]">
                Beautiful Bedsheets for Beautiful Homes
              </h2>
              <p className="mt-4 text-base text-[#0F1E3A]/75 leading-relaxed">
                Explore breathable cotton, refined floral prints, modern geometric
                weaves, and coordinated pillow cover sets curated for everyday
                grace and guest bedrooms alike.
              </p>

              <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#0F1E3A]/85">
                {BEDSHEET_STYLES.map((style) => (
                  <li key={style} className="pb-2 border-b border-[#D8CBB6]/70">
                    {style}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'bedsheets' })}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0F1E3A] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors cursor-pointer"
                >
                  <span>Explore Bedsheets</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildGeneralWhatsAppMessage('Bedsheets Collection'),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#1F6E4A]/35 bg-white px-5 py-3 text-sm font-semibold text-[#1F6E4A] hover:bg-[#1F6E4A] hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
              {bedsheetsCat && bedsheetProducts.length === 0 ? (
                <p className="mt-4 text-xs text-[#0F1E3A]/55">
                  Live products appear here as soon as they are added from the admin dashboard.
                </p>
              ) : null}
            </div>
          </div>

          {bedsheetProducts.length > 0 ? (
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bedsheetProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  whatsappNumber={settings.whatsappNumber}
                  onView={(slug) => onNavigate({ page: 'product', slug })}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* 4. Luxury Blanket Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1">
            <p className="text-xs font-medium tracking-[0.04em] text-[#9C7C3C] mb-2">
              Luxury Blanket Collection
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0F1E3A] leading-[1.1]">
              Wrap Yourself in Comfort
            </h2>
            <p className="mt-4 text-base text-[#0F1E3A]/75 leading-relaxed">
              From plush winter double-bed blankets to soft single-bed throws and
              printed seasonal designs, find warmth and rich texture tailored for
              Kanpur winters and year-round comfort.
            </p>

            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#0F1E3A]/85">
              {BLANKET_STYLES.map((style) => (
                <li key={style} className="pb-2 border-b border-[#E9E0D2]">
                  {style}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'blankets' })}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F1E3A] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors cursor-pointer"
              >
                <span>Explore Blankets</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  buildGeneralWhatsAppMessage('Blankets Collection'),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#1F6E4A]/35 bg-white px-5 py-3 text-sm font-semibold text-[#1F6E4A] hover:bg-[#1F6E4A] hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
            {blanketsCat && blanketProducts.length === 0 ? (
              <p className="mt-4 text-xs text-[#0F1E3A]/55">
                Live blanket designs and sizes appear here once published in the catalogue.
              </p>
            ) : null}
          </div>

          <div className="lg:col-span-6 overflow-hidden rounded-lg bg-[#E9E0D2] min-h-[300px] order-1 lg:order-2">
            <SafeImage
              src={settings.blanketBannerUrl}
              alt="Plush winter double bed blankets in champagne gold, cream and royal navy at Shama Textiles Kanpur"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
        </div>

        {blanketProducts.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {blanketProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                whatsappNumber={settings.whatsappNumber}
                onView={(slug) => onNavigate({ page: 'product', slug })}
              />
            ))}
          </div>
        ) : null}
      </section>

      {/* 5. Live Catalogue Showcase (Featured / New Arrivals / Popular) */}
      {showcaseProducts.length > 0 ? (
        <section className="bg-white border-t border-[#E9E0D2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14">
            <div>
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-medium text-[#9C7C3C] mb-1">
                    Available in Our Catalogue
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1E3A]">
                    {featured.length > 0 ? 'Featured Products' : 'Latest Additions'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'collections' })}
                  className="text-sm font-semibold text-[#0F1E3A] hover:text-[#9C7C3C] transition-colors cursor-pointer"
                >
                  Browse All →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {showcaseProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    whatsappNumber={settings.whatsappNumber}
                    onView={(slug) => onNavigate({ page: 'product', slug })}
                  />
                ))}
              </div>
            </div>

            {newArrivals.length > 0 ? (
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#0F1E3A] mb-6">
                  New Arrivals
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {newArrivals.slice(0, 4).map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      whatsappNumber={settings.whatsappNumber}
                      onView={(slug) => onNavigate({ page: 'product', slug })}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {popular.length > 0 ? (
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#0F1E3A] mb-6">
                  Popular Collections
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {popular.slice(0, 4).map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      whatsappNumber={settings.whatsappNumber}
                      onView={(slug) => onNavigate({ page: 'product', slug })}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 6. Showroom Visit Strip */}
      <section className="bg-[#0F1E3A] text-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF8F4]">
              Visit Shama Textiles in Kanpur
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#E9E0D2]/85 leading-relaxed flex items-start gap-2.5">
              <MapPin className="h-5 w-5 text-[#DEC896] shrink-0 mt-0.5" />
              <span>{settings.addressLine}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-md border border-[#DEC896]/45 px-5 py-3 text-sm font-medium text-[#DEC896] hover:bg-[#DEC896]/10 transition-colors tabular-nums"
            >
              <Phone className="h-4 w-4" />
              <span>{settings.phone}</span>
            </a>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'contact' })}
              className="inline-flex items-center gap-2 rounded-md bg-[#C9AB6B] px-6 py-3 text-sm font-semibold text-[#0F1E3A] hover:bg-[#DEC896] transition-colors cursor-pointer"
            >
              <span>Directions &amp; Enquiry</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
