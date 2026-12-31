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
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_SETTINGS,
} from './shared/fallbackCatalog.ts';
import type {
  CartItem,
  CategoryItem,
  ProductItem,
  SiteSettings,
} from './shared/types.ts';

const CART_STORAGE_KEY = 'shama_textiles_enquiry_bag_v1';

const APP_BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function stripBasePath(pathname: string): string {
  if (APP_BASE && APP_BASE !== '/' && pathname.startsWith(APP_BASE)) {
    const rest = pathname.slice(APP_BASE.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname;
}

function parseRouteFromPath(pathname: string): AppRoute {
  const clean = stripBasePath(pathname).replace(/\/+$/, '') || '/';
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
  const prefix = APP_BASE && APP_BASE !== '/' ? APP_BASE : '';
  switch (route.page) {
    case 'collections':
      return `${prefix}/collections`;
    case 'bedsheets':
      return `${prefix}/bedsheets`;
    case 'blankets':
      return `${prefix}/blankets`;
    case 'about':
      return `${prefix}/about`;
    case 'contact':
      return `${prefix}/contact`;
    case 'admin':
      return `${prefix}/admin`;
    case 'product':
      return `${prefix}/product/${encodeURIComponent(route.slug)}`;
    default:
      return `${prefix}/`;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromPath(window.location.pathname),
  );
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState<ProductItem[]>(FALLBACK_PRODUCTS);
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
    try {
      const [setRes, catRes, prodRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/categories'),
        fetch('/api/products'),
      ]);
      const isJson = (res: Response) =>
        res.ok && (res.headers.get('content-type') || '').includes('application/json');

      if (isJson(setRes)) {
        const sData = await setRes.json();
        if (sData.settings) setSettings(sData.settings);
      }
      if (isJson(catRes)) {
        const cData = await catRes.json();
        if (Array.isArray(cData.categories) && cData.categories.length > 0) {
          setCategories(cData.categories);
        }
      }
      if (isJson(prodRes)) {
        const pData = await prodRes.json();
        if (Array.isArray(pData.products)) {
          setProducts(pData.products);
        }
      }
    } catch {
      // Running on static hosting (e.g. GitHub Pages) without backend API;
      // keep pre-bundled Shama Textiles catalog active seamlessly.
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
