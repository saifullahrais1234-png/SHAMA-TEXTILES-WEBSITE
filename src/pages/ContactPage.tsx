import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import type { CategoryItem, SiteSettings } from '../shared/types.ts';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/format.ts';

interface ContactPageProps {
  settings: SiteSettings;
  categories: CategoryItem[];
}

export function ContactPage({ settings, categories }: ContactPageProps) {
  const telUrl = `tel:${settings.phone.replace(/\s+/g, '')}`;
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildGeneralWhatsAppMessage(),
  );
  const mapQuery = encodeURIComponent(settings.addressLine);
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <main>
      <section className="bg-[#0F1E3A] text-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <p className="text-xs tracking-[0.04em] text-[#DEC896] mb-2">
            Store Location &amp; Contact
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
            Visit Shama Textiles, Kanpur
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#E9E0D2]/90 leading-relaxed">
            Reach us for retail orders, wholesale enquiries, fabric details, and
            directions to our showroom near Badar Ali Chowk.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Showroom details & Google Maps */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-lg border border-[#E9E0D2] bg-white p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-3xl font-semibold text-[#0F1E3A]">
                {settings.brandName}
              </h2>

              <div className="space-y-4 text-sm text-[#0F1E3A]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#9C7C3C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#0F1E3A]">Showroom Address</p>
                    <p className="mt-0.5 leading-relaxed">{settings.addressLine}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#9C7C3C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#0F1E3A]">Phone &amp; WhatsApp</p>
                    <a
                      href={telUrl}
                      className="mt-0.5 inline-block hover:text-[#9C7C3C] tabular-nums"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#9C7C3C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#0F1E3A]">Business Hours</p>
                    <p className="mt-0.5">{settings.businessHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                <a
                  href={telUrl}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0F1E3A] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Now</span>
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[#1F6E4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#195C3E] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#D8CBB6] px-5 py-2.5 text-sm font-medium text-[#0F1E3A] hover:bg-[#F4EFE6] transition-colors"
                >
                  <span>Open Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E9E0D2] bg-white">
              <iframe
                title="Shama Textiles location near Badar Ali Chowk, Kanpur"
                src={mapEmbedUrl}
                className="w-full h-[320px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact enquiry form */}
          <div className="lg:col-span-6">
            <EnquiryForm
              categories={categories}
              whatsappNumber={settings.whatsappNumber}
              enquiryType="contact"
              heading="Send Us a Message"
              subheading="Have a question about bedsheets, winter blankets, curtains, towels, or wholesale pricing? Fill out the form below."
            />
          </div>
        </div>
      </section>
    </main>
  );
}
