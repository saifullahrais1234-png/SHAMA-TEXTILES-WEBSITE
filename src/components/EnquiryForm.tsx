import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import type { CategoryItem } from '../shared/types.ts';
import { buildWhatsAppUrl } from '../utils/format.ts';

interface EnquiryFormProps {
  categories: CategoryItem[];
  whatsappNumber: string;
  enquiryType?: 'product' | 'contact';
  defaultCategory?: string;
  defaultProduct?: string;
  heading?: string;
  subheading?: string;
}

export function EnquiryForm({
  categories,
  whatsappNumber,
  enquiryType = 'product',
  defaultCategory = '',
  defaultProduct = '',
  heading = 'Send a Product Enquiry',
  subheading = 'Share your requirement for retail or wholesale orders and our showroom team will respond promptly.',
}: EnquiryFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [categoryName, setCategoryName] = useState(defaultCategory);
  const [productName, setProductName] = useState(defaultProduct);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<number | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType,
          customerName: customerName.trim(),
          mobile: mobile.trim(),
          categoryName: categoryName.trim(),
          productName: productName.trim(),
          quantity: Number(quantity) || 1,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? 'Unable to submit enquiry. Please try again.');
        return;
      }
      setSubmittedRef(data.enquiry?.id ?? 1);
      setCustomerName('');
      setMobile('');
      setMessage('');
      setQuantity(1);
    } catch {
      setError('Network error while submitting your enquiry. Please try WhatsApp instead.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef !== null) {
    const waText = `Hello Shama Textiles, I submitted enquiry #${submittedRef}${
      productName ? ` for ${productName}` : ''
    }. Please share pricing and availability details.`;
    return (
      <div className="rounded-lg border border-[#D8CBB6] bg-white p-6 sm:p-8 text-center animate-fade-in">
        <CheckCircle2 className="h-10 w-10 text-[#1F6E4A] mx-auto mb-3" />
        <h3 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
          Thank you for your enquiry
        </h3>
        <p className="mt-2 text-sm text-[#0F1E3A]/75 max-w-md mx-auto leading-relaxed">
          Your enquiry has been saved with reference{' '}
          <span className="font-semibold tabular-nums">#{submittedRef}</span>. Our
          Kanpur showroom team will contact you shortly.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl(whatsappNumber, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#1F6E4A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#195C3E] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Message on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmittedRef(null)}
            className="rounded-md border border-[#D8CBB6] px-5 py-2.5 text-sm font-medium text-[#0F1E3A] hover:bg-[#F4EFE6] transition-colors cursor-pointer"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[#E9E0D2] bg-white p-6 sm:p-8 space-y-5"
      noValidate
    >
      <div>
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F1E3A]">
          {heading}
        </h3>
        <p className="mt-1.5 text-sm text-[#0F1E3A]/70 leading-relaxed">{subheading}</p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`enq-name-${enquiryType}`}
            className="block text-xs font-semibold text-[#0F1E3A] mb-1.5"
          >
            Customer Name *
          </label>
          <input
            id={`enq-name-${enquiryType}`}
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0F1E3A] placeholder:text-[#0F1E3A]/40 focus:border-[#B89550] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`enq-mobile-${enquiryType}`}
            className="block text-xs font-semibold text-[#0F1E3A] mb-1.5"
          >
            Mobile Number *
          </label>
          <input
            id={`enq-mobile-${enquiryType}`}
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0F1E3A] placeholder:text-[#0F1E3A]/40 focus:border-[#B89550] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`enq-cat-${enquiryType}`}
            className="block text-xs font-semibold text-[#0F1E3A] mb-1.5"
          >
            Product Category
          </label>
          <select
            id={`enq-cat-${enquiryType}`}
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            className="w-full rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0F1E3A] focus:border-[#B89550] focus:bg-white focus:outline-none"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
            <option value="Wholesale / Bulk Order">Wholesale / Bulk Order</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`enq-qty-${enquiryType}`}
            className="block text-xs font-semibold text-[#0F1E3A] mb-1.5"
          >
            Quantity
          </label>
          <input
            id={`enq-qty-${enquiryType}`}
            type="number"
            min={1}
            max={10000}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0F1E3A] tabular-nums focus:border-[#B89550] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`enq-product-${enquiryType}`}
          className="block text-xs font-semibold text-[#0F1E3A] mb-1.5"
        >
          Product Name
        </label>
        <input
          id={`enq-product-${enquiryType}`}
          type="text"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          placeholder="e.g. Floral Cotton King Size Bedsheet or Double Bed Blanket"
          className="w-full rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0F1E3A] placeholder:text-[#0F1E3A]/40 focus:border-[#B89550] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor={`enq-msg-${enquiryType}`}
          className="block text-xs font-semibold text-[#0F1E3A] mb-1.5"
        >
          Message
        </label>
        <textarea
          id={`enq-msg-${enquiryType}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Mention preferred sizes, colours, fabric, or wholesale requirements..."
          className="w-full rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0F1E3A] placeholder:text-[#0F1E3A]/40 focus:border-[#B89550] focus:bg-white focus:outline-none resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center rounded-md bg-[#0F1E3A] px-7 py-3 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#1F3B6D] disabled:opacity-60 cursor-pointer"
      >
        {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}
