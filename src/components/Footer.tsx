import { MessageCircle, Phone, MapPin, Clock, ExternalLink } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import type { CategoryItem, SiteSettings } from '../shared/types.ts';
import type { AppRoute } from './Header.tsx';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/format.ts';

interface FooterProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  onNavigate: (next: AppRoute) => void;
}

export function Footer({ settings, categories, onNavigate }: FooterProps) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildGeneralWhatsAppMessage(),
  );
  const telUrl = `tel:${settings.phone.replace(/\s+/g, '')}`;

  return (
    <footer className="bg-[#0F1E3A] text-[#F4EFE6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Brand intro */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm leading-relaxed text-[#E9E0D2]/85 max-w-xs">
              {settings.tagline} A trusted destination in Kanpur for bedsheets,
              blankets, curtains, towels, and coordinated home furnishing
              solutions for both retail and wholesale enquiries.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#DEC896]/40 px-3.5 py-2 text-xs font-medium text-[#DEC896] transition-colors hover:bg-[#DEC896]/10"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={telUrl}
                className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3.5 py-2 text-xs font-medium text-[#F4EFE6] transition-colors hover:bg-white/10"
              >
                <Phone className="h-4 w-4" />
                <span>Call</span>
              </a>
            </div>
            {(settings.instagramUrl || settings.facebookUrl) ? (
              <div className="flex items-center gap-4 pt-2 text-xs text-[#DEC896]">
                {settings.instagramUrl ? (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                {settings.facebookUrl ? (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Facebook</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-serif text-xl text-[#DEC896] mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#E9E0D2]/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home' })}
                  className="hover:text-[#DEC896] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'collections' })}
                  className="hover:text-[#DEC896] transition-colors cursor-pointer"
                >
                  All Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'bedsheets' })}
                  className="hover:text-[#DEC896] transition-colors cursor-pointer"
                >
                  Bedsheets Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'blankets' })}
                  className="hover:text-[#DEC896] transition-colors cursor-pointer"
                >
                  Blankets Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="hover:text-[#DEC896] transition-colors cursor-pointer"
                >
                  About Shama Textiles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="hover:text-[#DEC896] transition-colors cursor-pointer"
                >
                  Contact &amp; Showroom
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-serif text-xl text-[#DEC896] mb-4">Categories</h3>
            <ul className="space-y-2.5 text-sm text-[#E9E0D2]/85">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'collections', categorySlug: cat.slug })
                    }
                    className="hover:text-[#DEC896] transition-colors text-left cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Showroom info */}
          <div>
            <h3 className="font-serif text-xl text-[#DEC896] mb-4">Visit Our Showroom</h3>
            <div className="space-y-3 text-sm text-[#E9E0D2]/85 leading-relaxed">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#DEC896] shrink-0 mt-1" />
                <span>{settings.addressLine}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#DEC896] shrink-0" />
                <a href={telUrl} className="hover:text-[#DEC896] tabular-nums">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#DEC896] shrink-0 mt-0.5" />
                <span>{settings.businessHours}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E9E0D2]/65">
          <p>© {new Date().getFullYear()} {settings.brandName}, Kanpur. All rights reserved.</p>
          <p>Sabri Market, Near Badar Ali Chowk, Becon Ganj, Kanpur</p>
        </div>
      </div>
    </footer>
  );
}
