import { useEffect, useState } from 'react';
import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import type { CategoryItem, ProductItem, SiteSettings } from '../shared/types.ts';
import type { AppRoute } from '../components/Header.tsx';
import {
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../utils/format.ts';

interface ProductDetailPageProps {
  slug: string;
  settings: SiteSettings;
  categories: CategoryItem[];
  allProducts: ProductItem[];
  onNavigate: (next: AppRoute) => void;
  onAddToCart: (item: {
    product: ProductItem;
    size: string;
    colour: string;
    quantity: number;
  }) => void;
}

export function ProductDetailPage({
  slug,
  settings,
  categories,
  allProducts,
  onNavigate,
  onAddToCart,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<ProductItem | null>(() =>
    allProducts.find((p) => p.slug === slug) ?? null,
  );
  const [loading, setLoading] = useState(!product);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    const match = allProducts.find((p) => p.slug === slug);
    if (match) {
      setProduct(match);
      setSelectedSize(match.sizes[0] ?? '');
      setSelectedColour(match.colours[0] ?? '');
      setActiveImageIdx(0);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? 'Product not found.');
        return data.product as ProductItem;
      })
      .then((item) => {
        if (cancelled) return;
        setProduct(item);
        setSelectedSize(item.sizes[0] ?? '');
        setSelectedColour(item.colours[0] ?? '');
        setActiveImageIdx(0);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load product.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, allProducts]);

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-[4/3] rounded-lg bg-[#E9E0D2]" />
          <div className="space-y-4">
            <div className="h-4 w-32 bg-[#E9E0D2] rounded" />
            <div className="h-10 w-3/4 bg-[#E9E0D2] rounded" />
            <div className="h-24 w-full bg-[#E9E0D2] rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-4xl font-semibold text-[#0F1E3A]">
          Product Not Found
        </h1>
        <p className="mt-3 text-sm text-[#0F1E3A]/70">
          {error ?? 'This item may have been removed or renamed in the catalogue.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'collections' })}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#0F1E3A] px-6 py-3 text-sm font-semibold text-[#FAF8F4] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Collections</span>
        </button>
      </main>
    );
  }

  const images = product.images.length > 0 ? product.images : [''];
  const formattedPrice = formatINR(product.price);
  const waExtras = [
    selectedSize ? `Preferred size: ${selectedSize}.` : '',
    selectedColour ? `Colour: ${selectedColour}.` : '',
    quantity > 1 ? `Quantity: ${quantity}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildProductEnquiryMessage(product.name, waExtras),
  );

  const related = allProducts
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);

  const handleAdd = () => {
    onAddToCart({
      product,
      size: selectedSize,
      colour: selectedColour,
      quantity,
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate({ page: 'collections', categorySlug: product.categorySlug })}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#0F1E3A]/70 hover:text-[#0F1E3A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to {product.categoryName ?? 'Collections'}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Image gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E9E0D2] bg-white">
            <SafeImage
              src={images[activeImageIdx] || null}
              alt={`${product.name} view ${activeImageIdx + 1}`}
              fallbackLabel={product.name}
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 ? (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`aspect-[4/3] overflow-hidden rounded-md border transition-all cursor-pointer ${
                    i === activeImageIdx
                      ? 'border-[#0F1E3A] ring-2 ring-[#B89550]/45'
                      : 'border-[#E9E0D2] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Contiguous purchase / enquiry module */}
        <div className="lg:col-span-5 rounded-lg border border-[#E9E0D2] bg-white p-6 sm:p-8 space-y-5 lg:sticky lg:top-32">
          <div>
            <div className="text-xs text-[#0F1E3A]/60 flex flex-wrap items-center gap-x-2">
              <span>{product.categoryName}</span>
              {product.subcategory ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.subcategory}</span>
                </>
              ) : null}
            </div>
            <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#0F1E3A] leading-tight">
              {product.name}
            </h1>
          </div>

          <div className="pb-4 border-b border-[#F4EFE6]">
            {formattedPrice ? (
              <p className="text-2xl font-semibold text-[#0F1E3A] tabular-nums">
                {formattedPrice}
              </p>
            ) : (
              <p className="text-base font-medium text-[#9C7C3C]">
                Price available on enquiry
              </p>
            )}
          </div>

          {product.description ? (
            <p className="text-sm text-[#0F1E3A]/80 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          ) : null}

          {product.fabric ? (
            <p className="text-sm text-[#0F1E3A]/80">
              <span className="font-semibold text-[#0F1E3A]">Fabric:</span>{' '}
              {product.fabric}
            </p>
          ) : null}

          {product.sizes.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-[#0F1E3A] mb-2">Available Sizes</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#0F1E3A] text-[#FAF8F4] border-[#0F1E3A]'
                        : 'bg-[#FAF8F4] text-[#0F1E3A] border-[#D8CBB6] hover:border-[#B89550]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {product.colours.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-[#0F1E3A] mb-2">Available Colours</p>
              <div className="flex flex-wrap gap-2">
                {product.colours.map((colour) => (
                  <button
                    key={colour}
                    type="button"
                    onClick={() => setSelectedColour(colour)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedColour === colour
                        ? 'bg-[#0F1E3A] text-[#FAF8F4] border-[#0F1E3A]'
                        : 'bg-[#FAF8F4] text-[#0F1E3A] border-[#D8CBB6] hover:border-[#B89550]'
                    }`}
                  >
                    {colour}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-4 pt-1">
            <span className="text-xs font-semibold text-[#0F1E3A]">Quantity</span>
            <div className="inline-flex items-center rounded-md border border-[#D8CBB6]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-2.5 text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="p-2.5 text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0F1E3A] px-5 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors cursor-pointer"
            >
              {addedToast ? <Check className="h-4 w-4 text-[#DEC896]" /> : <ShoppingBag className="h-4 w-4" />}
              <span>{addedToast ? 'Added to Bag' : 'Add to Enquiry Bag'}</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1F6E4A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#195C3E] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
          <p className="text-xs text-[#0F1E3A]/55 leading-relaxed">
            Available for retail and wholesale enquiries at our Kanpur showroom. No online payment is collected on this site.
          </p>
        </div>
      </div>

      {/* Product Enquiry Form */}
      <section className="mt-16 max-w-3xl">
        <EnquiryForm
          categories={categories}
          whatsappNumber={settings.whatsappNumber}
          enquiryType="product"
          defaultCategory={product.categoryName ?? ''}
          defaultProduct={product.name}
          heading={`Enquire About ${product.name}`}
          subheading="Request pricing, available sizes, fabric details, or bulk wholesale availability."
        />
      </section>

      {/* Related Products */}
      {related.length > 0 ? (
        <section className="mt-16 pt-12 border-t border-[#E9E0D2]">
          <h2 className="font-serif text-3xl font-semibold text-[#0F1E3A] mb-7">
            Related Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappNumber={settings.whatsappNumber}
                onView={(nextSlug) => onNavigate({ page: 'product', slug: nextSlug })}
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
