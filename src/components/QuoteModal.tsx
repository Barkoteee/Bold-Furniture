import { useEffect, useState, type FormEvent } from 'react';
import { Check, Send, X } from 'lucide-react';
import { useSiteStore } from '../store/siteStore';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  initialProductId?: string;
  initialProductName?: string;
}

export function QuoteModal({
  open,
  onClose,
  initialProductId,
  initialProductName,
}: QuoteModalProps) {
  const { submitInquiry, visibleProducts } = useSiteStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productName, setProductName] = useState(initialProductName ?? '');
  const [quantity, setQuantity] = useState('1');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setProductName(initialProductName ?? '');
      setError('');
      setSubmittedRef(null);
    }
  }, [open, initialProductName]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError('Please provide a phone number or email address.');
      return;
    }

    const matched = visibleProducts.find((p) => p.name === productName);
    const created = submitInquiry({
      name,
      phone,
      email,
      productId: matched?.id ?? initialProductId,
      productName: productName.trim() || 'General Showroom Inquiry',
      quantity: Math.max(1, parseInt(quantity, 10) || 1),
      message,
    });
    setSubmittedRef(created.id.slice(-6).toUpperCase());
    setName('');
    setPhone('');
    setEmail('');
    setQuantity('1');
    setMessage('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div
        className="bold-overlay-in absolute inset-0 bg-[#0A0908]/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="bold-sheet-in relative z-10 w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-[20px] sm:rounded-none bg-[#F4EFE5] dark:bg-[#171513] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 text-[#1A1A1A] dark:text-[#F4EFE5] shadow-2xl">
        <div className="sticky top-0 z-10 bg-[#F4EFE5]/95 dark:bg-[#171513]/95 backdrop-blur-sm border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12">
          <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#1A1A1A]/20 dark:bg-[#F4EFE5]/22 sm:hidden" aria-hidden="true" />
          <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4">
            <div>
              <p className="font-geo text-[10px] tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                Showroom Desk
              </p>
              <h2
                id="quote-modal-title"
                className="font-display text-2xl font-normal text-[#1A1A1A] dark:text-[#F4EFE5]"
              >
                Request a Quote
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quote form"
              className="inline-flex h-11 w-11 items-center justify-center text-[#1A1A1A] dark:text-[#F4EFE5] hover:text-[#EA5B0C] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {submittedRef ? (
          <div className="px-5 pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:p-8 space-y-5">
            <div className="inline-flex h-12 w-12 items-center justify-center bg-[#16A34A]/12 border border-[#16A34A]/30 text-[#16A34A]">
              <Check className="w-6 h-6" strokeWidth={2} />
            </div>
            <div>
              <h3 className="font-display text-2xl font-normal">
                Quote request recorded
              </h3>
              <p className="mt-2 font-geo text-sm leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
                Reference <span className="font-mono font-semibold text-[#1A1A1A] dark:text-[#F4EFE5]">#{submittedRef}</span> has been saved to the showroom inquiry inbox. Our team can follow up using the contact details you provided.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] bg-[#1A1A1A] dark:bg-[#EA5B0C] px-6 font-geo text-xs font-medium tracking-[0.2em] uppercase text-[#F4EFE5] hover:bg-[#EA5B0C] dark:hover:bg-[#6B2208] transition-colors cursor-pointer"
            >
              Back to Collection
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quote-name"
                  className="block font-geo text-[10px] tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="quote-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Abebe Kebede"
                  className="w-full h-11 px-3.5 bg-[#ECE5D8] dark:bg-[#1E1B18] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
              <div>
                <label
                  htmlFor="quote-phone"
                  className="block font-geo text-[10px] tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+251 9..."
                  className="w-full h-11 px-3.5 bg-[#ECE5D8] dark:bg-[#1E1B18] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm tabular-nums text-[#1A1A1A] dark:text-[#F4EFE5] focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quote-email"
                className="block font-geo text-[10px] tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="quote-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-11 px-3.5 bg-[#ECE5D8] dark:bg-[#1E1B18] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="quote-product"
                  className="block font-geo text-[10px] tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-1.5"
                >
                  Product / Space
                </label>
                <input
                  id="quote-product"
                  list="bold-quote-products"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Select or type a piece"
                  className="w-full h-11 px-3.5 bg-[#ECE5D8] dark:bg-[#1E1B18] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] focus:outline-none focus:border-[#EA5B0C]"
                />
                <datalist id="bold-quote-products">
                  {visibleProducts.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label
                  htmlFor="quote-qty"
                  className="block font-geo text-[10px] tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-1.5"
                >
                  Quantity
                </label>
                <input
                  id="quote-qty"
                  type="number"
                  min={1}
                  max={9999}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#ECE5D8] dark:bg-[#1E1B18] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm tabular-nums text-[#1A1A1A] dark:text-[#F4EFE5] focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quote-message"
                className="block font-geo text-[10px] tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-1.5"
              >
                Finish, Sizing, or Project Notes
              </label>
              <textarea
                id="quote-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share preferred dimensions, leather/wood finishes, or delivery timeline..."
                className="w-full p-3.5 bg-[#ECE5D8] dark:bg-[#1E1B18] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] focus:outline-none focus:border-[#EA5B0C] resize-y"
              />
            </div>

            {error && (
              <p role="alert" className="font-geo text-xs text-[#DC2626]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] bg-[#EA5B0C] px-6 font-geo text-xs font-semibold tracking-[0.2em] uppercase text-[#FFFFFF] hover:bg-[#6B2208] transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" strokeWidth={1.9} />
              <span>Send Quote Request</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
