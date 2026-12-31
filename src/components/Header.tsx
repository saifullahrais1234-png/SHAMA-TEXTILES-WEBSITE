import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';

export type AppRoute =
  | { page: 'home' }
  | { page: 'collections'; categorySlug?: string }
  | { page: 'bedsheets' }
  | { page: 'blankets' }
  | { page: 'product'; slug: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'admin' };

interface HeaderProps {
  route: AppRoute;
  announcementText: string;
  cartCount: number;
  onNavigate: (next: AppRoute) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Collections', route: { page: 'collections' } },
  { label: 'Bedsheets', route: { page: 'bedsheets' } },
  { label: 'Blankets', route: { page: 'blankets' } },
  { label: 'About', route: { page: 'about' } },
  { label: 'Contact', route: { page: 'contact' } },
];

export function Header({
  route,
  announcementText,
  cartCount,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (next: AppRoute) => {
    setMobileOpen(false);
    onNavigate(next);
  };

  return (
    <div className="sticky top-0 z-30 w-full">
      {/* Slim announcement bar */}
      <div className="bg-[#0F1E3A] text-[#F4EFE6] text-center px-4 h-9 flex items-center justify-center">
        <p className="text-[12px] tracking-[0.02em] truncate max-w-4xl">
          {announcementText}
        </p>
      </div>

      {/* Main 3-zone header */}
      <header className="bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E9E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single brand wordmark */}
          <button
            type="button"
            onClick={() => go({ page: 'home' })}
            className="text-left focus-visible:outline-none cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Shama Textiles home"
          >
            <BrandLogo variant="dark" />
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const active = route.page === item.route.page;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => go(item.route)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0F1E3A]'
                      : 'text-[#0F1E3A]/70 hover:text-[#0F1E3A]'
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B89550]" />
                  ) : null}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => go({ page: 'admin' })}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.page === 'admin'
                  ? 'text-[#0F1E3A]'
                  : 'text-[#0F1E3A]/60 hover:text-[#0F1E3A]'
              }`}
            >
              Admin
              {route.page === 'admin' ? (
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B89550]" />
              ) : null}
            </button>
          </nav>

          {/* Zone 3: Primary action (Bag) + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open enquiry bag (${cartCount} items)`}
              className="inline-flex items-center gap-2 rounded-md border border-[#D8CBB6] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F1E3A] transition-colors hover:border-[#B89550] hover:bg-[#F4EFE6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-[#9C7C3C]" />
              <span>Bag</span>
              <span className="tabular-nums text-[#0F1E3A]/70">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex lg:hidden items-center justify-center rounded-md border border-[#D8CBB6] bg-white p-2 text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#E9E0D2] bg-[#FAF8F4] px-4 py-4 animate-fade-in"
          >
            <div className="flex flex-col space-y-1">
              <button
                type="button"
                onClick={() => go({ page: 'home' })}
                className={`text-left px-3 py-3 text-base font-medium border-b border-[#E9E0D2]/70 cursor-pointer ${
                  route.page === 'home' ? 'text-[#9C7C3C]' : 'text-[#0F1E3A]'
                }`}
              >
                Home
              </button>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => go(item.route)}
                  className={`text-left px-3 py-3 text-base font-medium border-b border-[#E9E0D2]/70 cursor-pointer ${
                    route.page === item.route.page ? 'text-[#9C7C3C]' : 'text-[#0F1E3A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => go({ page: 'admin' })}
                className={`text-left px-3 py-3 text-base font-medium cursor-pointer ${
                  route.page === 'admin' ? 'text-[#9C7C3C]' : 'text-[#0F1E3A]/80'
                }`}
              >
                Admin Dashboard
              </button>
            </div>
          </nav>
        ) : null}
      </header>
    </div>
  );
}
