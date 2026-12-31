import { ArrowRight, MessageCircle } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import type { SiteSettings } from '../shared/types.ts';
import type { AppRoute } from '../components/Header.tsx';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/format.ts';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (next: AppRoute) => void;
}

const PILLARS = [
  {
    number: '01.',
    title: 'Focus on Quality Products',
    description:
      'Every bedsheet, blanket, curtain, towel, and furnishing set is selected with attention to fabric feel, stitching finish, and lasting comfort.',
  },
  {
    number: '02.',
    title: 'Thoughtful Textile Collections',
    description:
      'From breathable everyday cotton and floral prints to plush winter blankets and coordinated room essentials, our range serves varied tastes and seasons.',
  },
  {
    number: '03.',
    title: 'Customer Satisfaction First',
    description:
      'We believe in transparent conversations about fabric details, sizes, and pricing so every customer can choose confidently for their home.',
  },
  {
    number: '04.',
    title: 'Home Furnishing Solutions',
    description:
      'Coordinate master bedrooms, guest rooms, and living areas with matching bedsheets, pillow covers, cushion covers, drapes, and bath linen.',
  },
  {
    number: '05.',
    title: 'Wholesale & Bulk Enquiries',
    description:
      'Alongside retail customers, we welcome bulk and wholesale enquiries from traders, hospitality buyers, and family gifting requirements in Kanpur and beyond.',
  },
];

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  return (
    <main>
      <section className="bg-[#0F1E3A] text-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
          <p className="text-xs tracking-[0.04em] text-[#DEC896] mb-2">
            About Shama Textiles
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold max-w-3xl leading-tight">
            {settings.tagline}
          </h1>
          <p className="mt-5 text-base text-[#E9E0D2]/90 max-w-2xl leading-relaxed">
            Located at Sabri Market near Badar Ali Chowk in Becon Ganj, Colonelganj,
            Kanpur, Shama Textiles is a home furnishing and textile showroom offering
            bedsheets, blankets, curtains, towels, and everyday comfort textiles.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch mb-16">
          <div className="lg:col-span-6 overflow-hidden rounded-lg bg-[#E9E0D2] min-h-[280px]">
            <SafeImage
              src={settings.bedsheetBannerUrl}
              alt="Shama Textiles home furnishing and bedsheet display"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1E3A]">
              Comfort, Quality &amp; Elegance in Every Thread
            </h2>
            <p className="text-base text-[#0F1E3A]/80 leading-relaxed">
              We aim to make selecting home textiles straightforward and enjoyable.
              Whether you are refreshing a single bedroom with printed cotton bedsheets,
              preparing for winter with warm double-bed blankets, or sourcing coordinated
              curtains and towels, our showroom helps you compare fabrics and sizes in person.
            </p>
            <p className="text-base text-[#0F1E3A]/80 leading-relaxed">
              Visit us in Kanpur or connect directly over WhatsApp for product photographs,
              current availability, sizing guidance, and pricing for both individual and
              wholesale quantities.
            </p>
            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'collections' })}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F1E3A] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors cursor-pointer"
              >
                <span>Browse Collections</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  buildGeneralWhatsAppMessage('Wholesale & Retail Enquiries'),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#1F6E4A]/35 bg-white px-5 py-3 text-sm font-semibold text-[#1F6E4A] hover:bg-[#1F6E4A] hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-[#E9E0D2]">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1E3A] mb-8">
            What We Focus On
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {PILLARS.map((item) => (
              <div key={item.title} className="pt-4 border-t border-[#D8CBB6]">
                <h3 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
                  <span className="text-[#9C7C3C] mr-1.5">{item.number}</span>
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#0F1E3A]/75 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
