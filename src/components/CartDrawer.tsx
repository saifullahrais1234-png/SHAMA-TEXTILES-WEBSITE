import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import type { CartItem } from '../shared/types.ts';
import { buildWhatsAppUrl, formatINR } from '../utils/format.ts';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  items,
  whatsappNumber,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<number | null>(null);

  if (!open) return null;

  const pricedItems = items.filter((i) => i.price !== null);
  const unpricedCount = items.length - pricedItems.length;
  const subtotal = pricedItems.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);

  const summaryLines = items.map((item) => {
    const bits = [item.name];
    if (item.size) bits.push(`Size: ${item.size}`);
    if (item.colour) bits.push(`Colour: ${item.colour}`);
    bits.push(`Qty: ${item.quantity}`);
    return `• ${bits.join(' | ')}`;
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (mobile.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'cart',
          customerName: customerName.trim(),
          mobile: mobile.trim(),
          categoryName: 'Bag Checkout Enquiry',
          productName: `${items.length} item(s)`,
          quantity: items.reduce((s, i) => s + i.quantity, 0),
          message: note.trim(),
          cartItems: items.map((i) => ({
            productId: i.productId,
            name: i.name,
            size: i.size,
            colour: i.colour,
            quantity: i.quantity,
            price: i.price,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? 'Unable to submit enquiry right now.');
        return;
      }
      setConfirmedId(data.enquiry?.id ?? 1);
      onClear();
    } catch {
      setError('Network error while submitting your enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#091326]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Enquiry Bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl animate-fade-in"
      >
        <div className="flex items-center justify-between border-b border-[#E9E0D2] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#9C7C3C]" />
            <h2 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
              Your Enquiry Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="rounded-md p-2 text-[#0F1E3A]/70 hover:bg-[#F4EFE6] hover:text-[#0F1E3A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {confirmedId !== null ? (
            <div className="rounded-lg border border-[#D8CBB6] bg-white p-6 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-[#1F6E4A] mx-auto" />
              <h3 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
                Enquiry Received
              </h3>
              <p className="text-sm text-[#0F1E3A]/75 leading-relaxed">
                Your bag enquiry <span className="font-semibold tabular-nums">#{confirmedId}</span>{' '}
                has been saved. No payment has been charged online. Our showroom will confirm
                availability and final pricing with you directly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedId(null);
                  onClose();
                }}
                className="inline-flex items-center justify-center rounded-md bg-[#0F1E3A] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4">
              <ShoppingBag className="h-10 w-10 text-[#B89550]/70 mb-3" />
              <h3 className="font-serif text-2xl text-[#0F1E3A]">Your bag is empty</h3>
              <p className="mt-2 text-sm text-[#0F1E3A]/65 max-w-xs leading-relaxed">
                Add products from our catalogue to prepare a combined retail or wholesale
                enquiry.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.colour}`}
                    className="flex gap-3.5 rounded-lg border border-[#E9E0D2] bg-white p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-[#F4EFE6]">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-lg leading-snug font-semibold text-[#0F1E3A] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemove(idx)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[#0F1E3A]/45 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#0F1E3A]/60 mt-0.5">
                        {[item.size, item.colour].filter(Boolean).join(' · ') || item.categoryName}
                      </p>
                      <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-md border border-[#D8CBB6]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#0F1E3A] tabular-nums">
                          {item.price !== null
                            ? formatINR(item.price * item.quantity)
                            : 'On enquiry'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[#E9E0D2] bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#0F1E3A]/75">
                    Estimated Total {unpricedCount > 0 ? '(priced items)' : ''}
                  </span>
                  <span className="font-semibold text-[#0F1E3A] tabular-nums">
                    {pricedItems.length > 0 ? formatINR(subtotal) : 'Confirmed on enquiry'}
                  </span>
                </div>
                <p className="text-xs text-[#0F1E3A]/60 leading-relaxed">
                  Checkout submits an enquiry directly to Shama Textiles — no online payment is
                  taken here.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                <h3 className="font-serif text-xl font-semibold text-[#0F1E3A]">
                  Customer Details
                </h3>
                {error ? (
                  <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                    {error}
                  </p>
                ) : null}
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full rounded-md border border-[#D8CBB6] bg-white px-3.5 py-2.5 text-sm text-[#0F1E3A] focus:border-[#B89550] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Mobile Number *"
                  className="w-full rounded-md border border-[#D8CBB6] bg-white px-3.5 py-2.5 text-sm text-[#0F1E3A] focus:border-[#B89550] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Delivery note or wholesale enquiry details (optional)"
                  className="w-full rounded-md border border-[#D8CBB6] bg-white px-3.5 py-2 text-sm text-[#0F1E3A] focus:border-[#B89550] focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md bg-[#0F1E3A] px-4 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending Enquiry...' : 'Submit Checkout Enquiry'}
                </button>
                <a
                  href={buildWhatsAppUrl(
                    whatsappNumber,
                    `Hello Shama Textiles, I would like to enquire about these items:\n${summaryLines.join('\n')}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-[#1F6E4A]/35 bg-white px-4 py-2.5 text-sm font-semibold text-[#1F6E4A] hover:bg-[#1F6E4A] hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send Bag on WhatsApp</span>
                </a>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
