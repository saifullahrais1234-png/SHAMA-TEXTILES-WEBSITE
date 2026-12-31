import { useCallback, useEffect, useState } from 'react';
import { Header, type AppRoute } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { WhatsAppFloat } from './components/WhatsAppFloat.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CollectionsPage } from './pages/CollectionsPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import type {
  CartItem,
  CategoryItem,
  ProductItem,
  SiteSettings,
} from './shared/types.ts';

const CART_STORAGE_KEY = 'shama_textiles_enquiry_bag_v1';

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  brandName: 'Shama Textiles',
  tagline: 'Transform Your Home with the Beauty of Textiles.',
  announcementText:
    'Welcome to Shama Textiles – Your Destination for Beautiful Home Textiles.',
  phone: '+91 99360 26786',
  whatsappNumber: '919936026786',
  addressLine:
    'Sabri Market, 100/388, Near Badar Ali Chowk, Becon Ganj, Colonelganj, Kanpur, Uttar Pradesh – 208001',
  businessHours: 'Monday – Sunday: 10:30 AM – 8:30 PM',
  instagramUrl: '',
  facebookUrl: '',
  heroTitle: 'Welcome to Shama Textiles',
  heroSubtitle:
    'Discover Premium Bedsheets, Blankets & Home Furnishing Collections.',
  heroImageUrl: '/src/assets/images/hero_luxury_bedroom_1798733064014.jpg',
  bedsheetBannerUrl: '/src/assets/images/category_bedsheets_floral_1798733064086.jpg',
  blanketBannerUrl: '/src/assets/images/category_blankets_cozy_1798733065319.jpg',
};

function parseRouteFromPath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/collections') return { page: 'collections' };
  if (clean === '/bedsheets') return { page: 'bedsheets' };
  if (clean === '/blankets') return { page: 'blankets' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/admin') return { page: 'admin' };
  if (clean.startsWith('/product/')) {
    return { page: 'product', slug: decodeURIComponent(clean.slice('/product/'.length)) };
  }
  return { page: 'home' };
}

function routeToPath(route: AppRoute): string {
  switch (route.page) {
    case 'collections':
      return '/collections';
    case 'bedsheets':
      return '/bedsheets';
    case 'blankets':
      return '/blankets';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
    case 'product':
      return `/product/${encodeURIComponent(route.slug)}`;
    default:
      return '/';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromPath(window.location.pathname),
  );
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const loadStorefront = useCallback(async () => {
    setDataError(null);
    try {
      const [setRes, catRes, prodRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/categories'),
        fetch('/api/products'),
      ]);
      if (setRes.ok) {
        const sData = await setRes.json();
        if (sData.settings) setSettings(sData.settings);
      }
      if (catRes.ok) {
        const cData = await catRes.json();
        setCategories(cData.categories ?? []);
      }
      if (prodRes.ok) {
        const pData = await prodRes.json();
        setProducts(pData.products ?? []);
      }
      if (!setRes.ok || !catRes.ok || !prodRes.ok) {
        setDataError('Some live catalogue data could not be refreshed right now.');
      }
    } catch {
      setDataError('Unable to reach the showroom catalogue server right now.');
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota failures
    }
  }, [cartItems]);

  useEffect(() => {
    const onPop = () => setRoute(parseRouteFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const nextPath = routeToPath(next);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = ({
    product,
    size,
    colour,
    quantity,
  }: {
    product: ProductItem;
    size: string;
    colour: string;
    quantity: number;
  }) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          item.colour === colour,
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          slug: product.slug,
          categoryName: product.categoryName ?? '',
          imageUrl: product.images[0] ?? '',
          size,
          colour,
          quantity,
          price: product.price,
        },
      ];
    });
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F1E3A]">
      <Header
        route={route}
        announcementText={settings.announcementText}
        cartCount={cartCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
      />

      {dataError ? (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900"
        >
          {dataError}
        </div>
      ) : null}

      <div className="flex-1">
        {route.page === 'home' ? (
          <HomePage
            settings={settings}
            categories={categories}
            products={products}
            onNavigate={navigate}
          />
        ) : null}

        {route.page === 'collections' ? (
          <CollectionsPage
            key={route.categorySlug ?? 'all'}
            settings={settings}
            categories={categories}
            products={products}
            initialCategorySlug={route.categorySlug ?? 'all'}
            onNavigate={navigate}
          />
        ) : null}

        {route.page === 'bedsheets' ? (
          <CollectionsPage
            key="bedsheets"
            settings={settings}
            categories={categories}
            products={products}
            initialCategorySlug="premium-bedsheets"
            title="Beautiful Bedsheets for Beautiful Homes"
            subtitle="Explore king size, double, single, floral printed, pure cotton, and designer bedsheet collections."
            bannerUrl={settings.bedsheetBannerUrl}
            onNavigate={navigate}
          />
        ) : null}

        {route.page === 'blankets' ? (
          <CollectionsPage
            key="blankets"
            settings={settings}
            categories={categories}
            products={products}
            initialCategorySlug="blankets-collection"
            title="Wrap Yourself in Comfort"
            subtitle="Discover plush winter double bed blankets, single bed blankets, and soft printed home blankets."
            bannerUrl={settings.blanketBannerUrl}
            onNavigate={navigate}
          />
        ) : null}

        {route.page === 'product' ? (
          <ProductDetailPage
            slug={route.slug}
            settings={settings}
            categories={categories}
            allProducts={products}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
          />
        ) : null}

        {route.page === 'about' ? (
          <AboutPage settings={settings} onNavigate={navigate} />
        ) : null}

        {route.page === 'contact' ? (
          <ContactPage settings={settings} categories={categories} />
        ) : null}

        {route.page === 'admin' ? (
          <AdminDashboardPage onStorefrontChanged={loadStorefront} />
        ) : null}
      </div>

      <Footer
        settings={settings}
        categories={categories}
        onNavigate={navigate}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(idx, delta) => {
          setCartItems((prev) =>
            prev
              .map((item, i) =>
                i === idx ? { ...item, quantity: item.quantity + delta } : item,
              )
              .filter((item) => item.quantity > 0),
          );
        }}
        onRemove={(idx) => {
          setCartItems((prev) => prev.filter((_, i) => i !== idx));
        }}
        onClear={() => setCartItems([])}
      />

      <WhatsAppFloat whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}
