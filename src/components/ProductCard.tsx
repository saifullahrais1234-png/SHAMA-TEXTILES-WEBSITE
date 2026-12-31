import { MessageCircle } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import type { ProductItem } from '../shared/types.ts';
import {
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../utils/format.ts';

interface ProductCardProps {
  product: ProductItem;
  whatsappNumber: string;
  onView: (slug: string) => void;
}

export function ProductCard({
  product,
  whatsappNumber,
  onView,
}: ProductCardProps) {
  const formattedPrice = formatINR(product.price);
  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildProductEnquiryMessage(product.name),
  );
  const coverImage = product.images[0] ?? null;

  return (
    <article className="group flex flex-col bg-white border border-[#E9E0D2] rounded-lg overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-[#D8CBB6]">
      <button
        type="button"
        onClick={() => onView(product.slug)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4EFE6] text-left cursor-pointer"
        aria-label={`View ${product.name}`}
      >
        <SafeImage
          src={coverImage}
          alt={`${product.name} – ${product.categoryName ?? 'Shama Textiles Kanpur'}`}
          fallbackLabel={product.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="text-[12px] text-[#0F1E3A]/60 flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1.5">
          <span>{product.categoryName ?? 'Collection'}</span>
          {product.subcategory ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{product.subcategory}</span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onView(product.slug)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-serif text-[21px] leading-snug font-semibold text-[#0F1E3A] group-hover:text-[#9C7C3C] transition-colors">
            {product.name}
          </h3>
        </button>

        {product.description ? (
          <p className="mt-2 text-sm text-[#0F1E3A]/70 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        ) : null}

        {(product.fabric || product.sizes.length > 0) ? (
          <div className="mt-3 pt-3 border-t border-[#F4EFE6] space-y-1 text-xs text-[#0F1E3A]/70">
            {product.fabric ? (
              <p>
                <span className="font-medium text-[#0F1E3A]">Fabric:</span>{' '}
                {product.fabric}
              </p>
            ) : null}
            {product.sizes.length > 0 ? (
              <p>
                <span className="font-medium text-[#0F1E3A]">Sizes:</span>{' '}
                {product.sizes.join(', ')}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            {formattedPrice ? (
              <span className="text-base font-semibold text-[#0F1E3A] tabular-nums">
                {formattedPrice}
              </span>
            ) : (
              <span className="text-xs font-medium text-[#9C7C3C]">
                Price on enquiry
              </span>
            )}
            {product.isNewArrival ? (
              <span className="text-xs text-[#0F1E3A]/55">New arrival</span>
            ) : product.isFeatured ? (
              <span className="text-xs text-[#0F1E3A]/55">Featured</span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onView(product.slug)}
              className="inline-flex items-center justify-center rounded-md bg-[#0F1E3A] px-3 py-2.5 text-xs font-semibold text-[#FAF8F4] transition-colors hover:bg-[#1F3B6D] whitespace-nowrap cursor-pointer"
            >
              View Product
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#1F6E4A]/30 bg-white px-3 py-2.5 text-xs font-semibold text-[#1F6E4A] transition-colors hover:bg-[#1F6E4A] hover:text-white whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>Enquire Now</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
