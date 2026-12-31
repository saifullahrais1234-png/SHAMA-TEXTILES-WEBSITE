import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  LogOut,
  MessageCircle,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import type {
  AdminProfile,
  CategoryItem,
  EnquiryItem,
  ProductItem,
  SiteSettings,
} from '../shared/types.ts';
import {
  buildWhatsAppUrl,
  compressImageToDataUrl,
  formatDateShort,
  formatINR,
} from '../utils/format.ts';

interface AdminDashboardPageProps {
  onStorefrontChanged: () => void;
}

type AdminTab = 'products' | 'categories' | 'enquiries' | 'settings';

export function AdminDashboardPage({ onStorefrontChanged }: AdminDashboardPageProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Product modal form state
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pCatId, setPCatId] = useState<number>(0);
  const [pSubcat, setPSubcat] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pFabric, setPFabric] = useState('');
  const [pSizes, setPSizes] = useState('');
  const [pColours, setPColours] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pImages, setPImages] = useState<string[]>([]);
  const [pFeatured, setPFeatured] = useState(false);
  const [pNew, setPNew] = useState(true);
  const [pPopular, setPPopular] = useState(false);
  const [pActive, setPActive] = useState(true);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category form state
  const [cEditId, setCEditId] = useState<number | null>(null);
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cSubcats, setCSubcats] = useState('');
  const [cImageUrl, setCImageUrl] = useState('');
  const [cIsSample, setCIsSample] = useState(false);
  const [savingCat, setSavingCat] = useState(false);

  // Settings form state
  const [savingSettings, setSavingSettings] = useState(false);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setErrorBanner(null);
    setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
    });
  }, []);

  const loadProfile = async () => {
    setProfileError(null);
    try {
      const res = await authFetch('/api/admin/me');
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data?.error ?? 'Could not verify your account.');
        return;
      }
      setProfile(data.profile);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to verify session.');
    }
  };

  const loadAllAdminData = async () => {
    setLoadingData(true);
    setErrorBanner(null);
    try {
      const [catRes, prodRes, enqRes, setRes] = await Promise.all([
        fetch('/api/categories'),
        authFetch('/api/admin/products'),
        authFetch('/api/admin/enquiries'),
        fetch('/api/settings'),
      ]);
      const [catData, prodData, enqData, setData] = await Promise.all([
        catRes.json(),
        prodRes.json(),
        enqRes.json(),
        setRes.json(),
      ]);
      if (catRes.ok) {
        setCategories(catData.categories ?? []);
        if (!pCatId && catData.categories?.[0]) {
          setPCatId(catData.categories[0].id);
        }
      }
      if (prodRes.ok) setProducts(prodData.products ?? []);
      if (enqRes.ok) setEnquiries(enqData.enquiries ?? []);
      if (setRes.ok) setSettings(setData.settings ?? null);
    } catch {
      setErrorBanner('Unable to load dashboard records. Please refresh.');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (firebaseUser) {
      loadProfile();
    } else {
      setProfile(null);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadAllAdminData();
    }
  }, [profile?.role]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setProfileError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Sign-in was cancelled or failed.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleClaimAdmin = async () => {
    setClaiming(true);
    setProfileError(null);
    try {
      const res = await authFetch('/api/admin/claim', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data?.error ?? 'Could not activate admin access.');
        return;
      }
      setProfile(data.profile);
      flashNotice('Store owner access activated.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setClaiming(false);
    }
  };

  const openNewProductForm = () => {
    setEditingProduct(null);
    setPName('');
    setPCatId(categories[0]?.id ?? 0);
    setPSubcat('');
    setPDesc('');
    setPFabric('');
    setPSizes('');
    setPColours('');
    setPPrice('');
    setPImages([]);
    setPFeatured(false);
    setPNew(true);
    setPPopular(false);
    setPActive(true);
    setShowProductForm(true);
  };

  const openEditProductForm = (p: ProductItem) => {
    setEditingProduct(p);
    setPName(p.name);
    setPCatId(p.categoryId);
    setPSubcat(p.subcategory);
    setPDesc(p.description);
    setPFabric(p.fabric);
    setPSizes(p.sizes.join(', '));
    setPColours(p.colours.join(', '));
    setPPrice(p.price !== null ? String(p.price) : '');
    setPImages(p.images);
    setPFeatured(p.isFeatured);
    setPNew(p.isNewArrival);
    setPPopular(p.isPopular);
    setPActive(p.isActive);
    setShowProductForm(true);
  };

  const uploadSingleImageFile = async (file: File): Promise<string> => {
    const dataUrl = await compressImageToDataUrl(file);
    const res = await authFetch('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error ?? 'Image upload failed.');
    }
    return data.url as string;
  };

  const handleProductImagesSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingImg(true);
    setErrorBanner(null);
    try {
      const urls: string[] = [];
      for (const file of files.slice(0, 6)) {
        const url = await uploadSingleImageFile(file);
        urls.push(url);
      }
      setPImages((prev) => [...prev, ...urls].slice(0, 10));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    setErrorBanner(null);
    try {
      const payload = {
        name: pName.trim(),
        categoryId: Number(pCatId),
        subcategory: pSubcat.trim(),
        description: pDesc.trim(),
        fabric: pFabric.trim(),
        sizes: pSizes.split(',').map((s) => s.trim()).filter(Boolean),
        colours: pColours.split(',').map((s) => s.trim()).filter(Boolean),
        price: pPrice.trim() === '' ? null : Number(pPrice),
        images: pImages,
        isFeatured: pFeatured,
        isNewArrival: pNew,
        isPopular: pPopular,
        isActive: pActive,
      };
      const endpoint = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const res = await authFetch(endpoint, {
        method: editingProduct ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error ?? 'Could not save product.');
        return;
      }
      setShowProductForm(false);
      await loadAllAdminData();
      onStorefrontChanged();
      flashNotice(editingProduct ? 'Product updated.' : 'Product added to catalogue.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Delete this product from the catalogue?')) return;
    setErrorBanner(null);
    try {
      const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error ?? 'Could not delete product.');
        return;
      }
      await loadAllAdminData();
      onStorefrontChanged();
      flashNotice('Product deleted.');
    } catch {
      setErrorBanner('Unable to delete product.');
    }
  };

  const handleCategoryImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadSingleImageFile(file);
      setCImageUrl(url);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setErrorBanner(null);
    try {
      const payload = {
        name: cName.trim(),
        description: cDesc.trim(),
        imageUrl: cImageUrl.trim(),
        subcategories: cSubcats.split(',').map((s) => s.trim()).filter(Boolean),
        isSample: cIsSample,
      };
      const endpoint = cEditId
        ? `/api/admin/categories/${cEditId}`
        : '/api/admin/categories';
      const res = await authFetch(endpoint, {
        method: cEditId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error ?? 'Could not save category.');
        return;
      }
      setCEditId(null);
      setCName('');
      setCDesc('');
      setCSubcats('');
      setCImageUrl('');
      setCIsSample(false);
      await loadAllAdminData();
      onStorefrontChanged();
      flashNotice(cEditId ? 'Category updated.' : 'Category created.');
    } catch {
      setErrorBanner('Unable to save category.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm('Delete this category?')) return;
    const res = await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setErrorBanner(data?.error ?? 'Could not delete category.');
      return;
    }
    await loadAllAdminData();
    onStorefrontChanged();
    flashNotice('Category removed.');
  };

  const handleEnquiryStatus = async (id: number, status: 'new' | 'contacted' | 'closed') => {
    const res = await authFetch(`/api/admin/enquiries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      flashNotice('Enquiry status updated.');
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    if (!window.confirm('Delete this customer enquiry?')) return;
    const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      flashNotice('Enquiry deleted.');
    }
  };

  const handleBannerUpload = async (
    field: 'heroImageUrl' | 'bedsheetBannerUrl' | 'blanketBannerUrl',
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setUploadingImg(true);
    try {
      const url = await uploadSingleImageFile(file);
      setSettings({ ...settings, [field]: url });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to upload banner.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    setErrorBanner(null);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          brandName: settings.brandName,
          tagline: settings.tagline,
          announcementText: settings.announcementText,
          phone: settings.phone,
          whatsappNumber: settings.whatsappNumber,
          addressLine: settings.addressLine,
          businessHours: settings.businessHours,
          instagramUrl: settings.instagramUrl,
          facebookUrl: settings.facebookUrl,
          heroTitle: settings.heroTitle,
          heroSubtitle: settings.heroSubtitle,
          heroImageUrl: settings.heroImageUrl,
          bedsheetBannerUrl: settings.bedsheetBannerUrl,
          blanketBannerUrl: settings.blanketBannerUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error ?? 'Could not save settings.');
        return;
      }
      setSettings(data.settings);
      onStorefrontChanged();
      flashNotice('Storefront settings saved.');
    } catch {
      setErrorBanner('Unable to save store settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authReady) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#0F1E3A]/65">
        Checking sign-in status...
      </main>
    );
  }

  if (!firebaseUser) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20">
        <div className="rounded-lg border border-[#E9E0D2] bg-white p-8 text-center space-y-5">
          <ShieldCheck className="h-10 w-10 text-[#9C7C3C] mx-auto" />
          <h1 className="font-serif text-3xl font-semibold text-[#0F1E3A]">
            Admin Dashboard Sign-In
          </h1>
          <p className="text-sm text-[#0F1E3A]/70 leading-relaxed">
            Sign in with your Google account to manage Shama Textiles products,
            categories, banners, store contact info, and customer enquiries.
          </p>
          {profileError ? (
            <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
              {profileError}
            </p>
          ) : null}
          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center rounded-md bg-[#0F1E3A] px-5 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] transition-colors cursor-pointer disabled:opacity-60"
          >
            {signingIn ? 'Opening Sign-In...' : 'Sign in with Google'}
          </button>
        </div>
      </main>
    );
  }

  if (profile && profile.role !== 'admin') {
    return (
      <main className="max-w-lg mx-auto px-4 py-20">
        <div className="rounded-lg border border-[#E9E0D2] bg-white p-8 text-center space-y-4">
          <ShieldCheck className="h-10 w-10 text-[#9C7C3C] mx-auto" />
          <h1 className="font-serif text-3xl font-semibold text-[#0F1E3A]">
            {profile.canClaimOwnership ? 'Activate Store Owner Access' : 'Access Restricted'}
          </h1>
          <p className="text-sm text-[#0F1E3A]/75 leading-relaxed">
            Signed in as <span className="font-medium text-[#0F1E3A]">{profile.email}</span>.{' '}
            {profile.canClaimOwnership
              ? 'No admin account has been assigned yet. Claim owner access now to manage your store catalogue and enquiries.'
              : 'This account does not have administrator permissions for Shama Textiles.'}
          </p>
          {profileError ? (
            <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
              {profileError}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {profile.canClaimOwnership ? (
              <button
                type="button"
                disabled={claiming}
                onClick={handleClaimAdmin}
                className="rounded-md bg-[#0F1E3A] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] cursor-pointer"
              >
                {claiming ? 'Activating...' : 'Claim Store Owner Access'}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => logOut()}
              className="rounded-md border border-[#D8CBB6] px-5 py-2.5 text-sm font-medium text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E9E0D2]">
        <div>
          <p className="text-xs font-medium text-[#9C7C3C] mb-1">
            Shama Textiles Management
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1E3A]">
            Admin Dashboard
          </h1>
          <p className="text-xs text-[#0F1E3A]/60 mt-1">
            Signed in as {firebaseUser.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => logOut()}
          className="inline-flex items-center gap-2 rounded-md border border-[#D8CBB6] bg-white px-4 py-2 text-xs font-semibold text-[#0F1E3A] hover:bg-[#F4EFE6] self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Notifications */}
      {notice ? (
        <div className="flex items-center gap-2 rounded-md border border-[#1F6E4A]/30 bg-[#1F6E4A]/10 px-4 py-3 text-sm text-[#195C3E]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}
      {errorBanner ? (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorBanner}
        </div>
      ) : null}

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#E9E0D2] bg-white p-4">
          <p className="text-xs text-[#0F1E3A]/60">Total Products</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-[#0F1E3A] tabular-nums">
            {products.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#E9E0D2] bg-white p-4">
          <p className="text-xs text-[#0F1E3A]/60">Categories</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-[#0F1E3A] tabular-nums">
            {categories.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#E9E0D2] bg-white p-4">
          <p className="text-xs text-[#0F1E3A]/60">Total Enquiries</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-[#0F1E3A] tabular-nums">
            {enquiries.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#E9E0D2] bg-white p-4">
          <p className="text-xs text-[#0F1E3A]/60">New Enquiries</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-[#9C7C3C] tabular-nums">
            {enquiries.filter((e) => e.status === 'new').length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E9E0D2] pb-3">
        {(
          [
            { id: 'products', label: 'Products' },
            { id: 'categories', label: 'Categories' },
            { id: 'enquiries', label: 'Customer Enquiries' },
            { id: 'settings', label: 'Banners & Store Info' },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-[#0F1E3A] text-[#FAF8F4]'
                : 'bg-white border border-[#E9E0D2] text-[#0F1E3A]/75 hover:border-[#B89550]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loadingData ? (
        <p className="text-sm text-[#0F1E3A]/60 py-8">Loading store data...</p>
      ) : null}

      {/* PRODUCTS TAB */}
      {tab === 'products' ? (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
              Manage Catalogue Products
            </h2>
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F1E3A] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          </div>

          {products.length === 0 ? (
            <div className="rounded-lg border border-[#E9E0D2] bg-white p-10 text-center">
              <p className="font-serif text-2xl text-[#0F1E3A]">No products added yet</p>
              <p className="mt-2 text-sm text-[#0F1E3A]/65 max-w-md mx-auto">
                Click &ldquo;Add Product&rdquo; to publish bedsheets, blankets, curtains,
                towels, or cushion sets with multiple photographs and optional pricing.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-[#E9E0D2] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E9E0D2] bg-[#FAF8F4] text-xs font-semibold text-[#0F1E3A]/70">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Flags</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EFE6]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 rounded overflow-hidden bg-[#F4EFE6] shrink-0">
                            <SafeImage src={p.images[0] ?? null} alt={p.name} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="font-medium text-[#0F1E3A]">{p.name}</p>
                            <p className="text-xs text-[#0F1E3A]/55">{p.fabric || p.subcategory}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#0F1E3A]/75">{p.categoryName}</td>
                      <td className="px-4 py-3 tabular-nums text-[#0F1E3A]">
                        {formatINR(p.price) ?? 'On enquiry'}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#0F1E3A]/65">
                        {[
                          p.isFeatured ? 'Featured' : '',
                          p.isNewArrival ? 'New' : '',
                          p.isPopular ? 'Popular' : '',
                          !p.isActive ? 'Hidden' : '',
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Standard'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditProductForm(p)}
                          aria-label={`Edit ${p.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F1E3A] hover:text-[#9C7C3C] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add/Edit Product Modal */}
          {showProductForm ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-[#091326]/60" onClick={() => setShowProductForm(false)} />
              <form
                onSubmit={handleSaveProduct}
                className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-white p-6 sm:p-8 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#E9E0D2] pb-3">
                  <h3 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button type="button" onClick={() => setShowProductForm(false)} className="p-1.5 hover:bg-[#F4EFE6] rounded cursor-pointer">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="e.g. Royal Floral Cotton King Bedsheet"
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Category *</label>
                    <select
                      required
                      value={pCatId}
                      onChange={(e) => setPCatId(Number(e.target.value))}
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Subcategory</label>
                    <input
                      type="text"
                      value={pSubcat}
                      onChange={(e) => setPSubcat(e.target.value)}
                      placeholder="e.g. King Size Bedsheets"
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Price in ₹ (leave blank for enquiry)</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm tabular-nums focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Fabric Details</label>
                    <input
                      type="text"
                      value={pFabric}
                      onChange={(e) => setPFabric(e.target.value)}
                      placeholder="e.g. 100% Pure Cotton"
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Sizes (comma separated)</label>
                    <input
                      type="text"
                      value={pSizes}
                      onChange={(e) => setPSizes(e.target.value)}
                      placeholder="King, Double, Single"
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Colours (comma separated)</label>
                    <input
                      type="text"
                      value={pColours}
                      onChange={(e) => setPColours(e.target.value)}
                      placeholder="Royal Navy, Ivory, Beige"
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)}
                      placeholder="Include weave, pillow cover count, care notes, etc."
                      className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Image uploads */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#0F1E3A]">Product Photographs</label>
                    <label className="inline-flex items-center gap-1.5 rounded-md border border-[#D8CBB6] px-3 py-1.5 text-xs font-medium text-[#0F1E3A] hover:bg-[#F4EFE6] cursor-pointer">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>{uploadingImg ? 'Uploading...' : 'Upload Photos'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="sr-only"
                        disabled={uploadingImg}
                        onChange={handleProductImagesSelect}
                      />
                    </label>
                  </div>
                  {pImages.length > 0 ? (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                      {pImages.map((url, idx) => (
                        <div key={`${url}-${idx}`} className="relative aspect-[4/3] rounded overflow-hidden border border-[#E9E0D2]">
                          <SafeImage src={url} alt={`Product ${idx + 1}`} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setPImages((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label="Remove image"
                            className="absolute top-1 right-1 rounded-full bg-black/65 p-1 text-white cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#0F1E3A]/55">Upload one or more JPEG, PNG, or WebP photos.</p>
                  )}
                </div>

                {/* Visibility flags */}
                <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-[#0F1E3A]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
                    <span>Featured</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pNew} onChange={(e) => setPNew(e.target.checked)} />
                    <span>New Arrival</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pPopular} onChange={(e) => setPPopular(e.target.checked)} />
                    <span>Popular</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pActive} onChange={(e) => setPActive(e.target.checked)} />
                    <span>Visible on Website</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-[#E9E0D2]">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="rounded-md border border-[#D8CBB6] px-4 py-2 text-xs font-semibold text-[#0F1E3A] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct || uploadingImg}
                    className="rounded-md bg-[#0F1E3A] px-5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] disabled:opacity-60 cursor-pointer"
                  >
                    {savingProduct ? 'Saving...' : editingProduct ? 'Update Product' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* CATEGORIES TAB */}
      {tab === 'categories' ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
              Product Categories
            </h2>
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col sm:flex-row gap-4 rounded-lg border border-[#E9E0D2] bg-white p-4"
              >
                <div className="h-24 w-full sm:w-32 shrink-0 overflow-hidden rounded bg-[#F4EFE6]">
                  <SafeImage src={cat.imageUrl} alt={cat.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#0F1E3A]">{cat.name}</h3>
                      <p className="text-xs text-[#0F1E3A]/55">
                        {cat.productCount ?? 0} products {cat.isSample ? '· Sample category' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCEditId(cat.id);
                          setCName(cat.name);
                          setCDesc(cat.description);
                          setCSubcats(cat.subcategories.join(', '));
                          setCImageUrl(cat.imageUrl);
                          setCIsSample(cat.isSample);
                        }}
                        className="text-xs font-medium text-[#0F1E3A] hover:text-[#9C7C3C] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-[#0F1E3A]/70 line-clamp-2">{cat.description}</p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-5 rounded-lg border border-[#E9E0D2] bg-white p-6 space-y-4"
          >
            <h3 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
              {cEditId ? 'Edit Category' : 'Add New Category'}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="w-full rounded-md border border-[#D8CBB6] px-3 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Description</label>
              <textarea
                rows={2}
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                className="w-full rounded-md border border-[#D8CBB6] px-3 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Subcategories (comma separated)</label>
              <input
                type="text"
                value={cSubcats}
                onChange={(e) => setCSubcats(e.target.value)}
                className="w-full rounded-md border border-[#D8CBB6] px-3 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#0F1E3A]">Category Image</label>
                <label className="text-xs text-[#9C7C3C] font-medium hover:underline cursor-pointer">
                  Upload
                  <input type="file" accept="image/*" className="sr-only" onChange={handleCategoryImageUpload} />
                </label>
              </div>
              <input
                type="text"
                value={cImageUrl}
                onChange={(e) => setCImageUrl(e.target.value)}
                placeholder="/src/assets/images/..."
                className="w-full rounded-md border border-[#D8CBB6] px-3 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F1E3A] cursor-pointer">
              <input type="checkbox" checked={cIsSample} onChange={(e) => setCIsSample(e.target.checked)} />
              <span>Mark as sample category</span>
            </label>
            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={savingCat}
                className="rounded-md bg-[#0F1E3A] px-5 py-2 text-xs font-semibold text-[#FAF8F4] cursor-pointer"
              >
                {savingCat ? 'Saving...' : cEditId ? 'Update Category' : 'Add Category'}
              </button>
              {cEditId ? (
                <button
                  type="button"
                  onClick={() => {
                    setCEditId(null);
                    setCName('');
                    setCDesc('');
                    setCSubcats('');
                    setCImageUrl('');
                  }}
                  className="rounded-md border border-[#D8CBB6] px-4 py-2 text-xs font-medium text-[#0F1E3A] cursor-pointer"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </section>
      ) : null}

      {/* ENQUIRIES TAB */}
      {tab === 'enquiries' ? (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
            Customer Enquiries
          </h2>
          {enquiries.length === 0 ? (
            <div className="rounded-lg border border-[#E9E0D2] bg-white p-10 text-center text-sm text-[#0F1E3A]/65">
              No enquiries submitted yet. Customer product, bag checkout, and contact enquiries will appear here automatically.
            </div>
          ) : (
            <div className="space-y-3">
              {enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-lg border border-[#E9E0D2] bg-white p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-serif text-xl font-semibold text-[#0F1E3A]">
                        {enq.customerName}{' '}
                        <span className="text-xs font-sans font-normal text-[#0F1E3A]/55 tabular-nums">
                          #{enq.id} · {formatDateShort(enq.createdAt)} · {enq.enquiryType}
                        </span>
                      </p>
                      <p className="text-sm text-[#0F1E3A]/80 tabular-nums">{enq.mobile}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          handleEnquiryStatus(enq.id, e.target.value as EnquiryItem['status'])
                        }
                        className="rounded-md border border-[#D8CBB6] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-medium text-[#0F1E3A]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                      <a
                        href={buildWhatsAppUrl(
                          enq.mobile,
                          `Hello ${enq.customerName}, thank you for contacting Shama Textiles Kanpur regarding ${
                            enq.productName || enq.categoryName || 'your enquiry'
                          }.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-[#1F6E4A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#195C3E]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(enq.id)}
                        className="rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-[#0F1E3A]/70 flex flex-wrap gap-x-4 gap-y-1">
                    {enq.categoryName ? <span><strong>Category:</strong> {enq.categoryName}</span> : null}
                    {enq.productName ? <span><strong>Product:</strong> {enq.productName}</span> : null}
                    <span><strong>Qty:</strong> {enq.quantity}</span>
                  </div>
                  {enq.cartItems.length > 0 ? (
                    <ul className="border-t border-[#F4EFE6] pt-2 text-xs text-[#0F1E3A]/80 space-y-1">
                      {enq.cartItems.map((ci, i) => (
                        <li key={`${ci.productId}-${i}`}>
                          • {ci.name} {ci.size ? `(${ci.size})` : ''} {ci.colour ? `– ${ci.colour}` : ''} × {ci.quantity}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {enq.message ? (
                    <p className="text-sm text-[#0F1E3A]/80 bg-[#FAF8F4] rounded-md p-3">
                      {enq.message}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* SETTINGS TAB */}
      {tab === 'settings' && settings ? (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-lg border border-[#E9E0D2] bg-white p-6 sm:p-8 space-y-6 max-w-3xl"
        >
          <h2 className="font-serif text-2xl font-semibold text-[#0F1E3A]">
            Banners &amp; Showroom Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Announcement Bar Text</label>
              <input
                type="text"
                value={settings.announcementText}
                onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Hero Heading</label>
              <input
                type="text"
                value={settings.heroTitle}
                onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Phone Number</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm tabular-nums focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Hero Subtitle</label>
              <input
                type="text"
                value={settings.heroSubtitle}
                onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">WhatsApp Number (digits only)</label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm tabular-nums focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Business Hours</label>
              <input
                type="text"
                value={settings.businessHours}
                onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Showroom Address</label>
              <textarea
                rows={2}
                value={settings.addressLine}
                onChange={(e) => setSettings({ ...settings, addressLine: e.target.value })}
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Instagram Profile URL (optional)</label>
              <input
                type="url"
                value={settings.instagramUrl}
                onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/..."
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1E3A] mb-1">Facebook Profile URL (optional)</label>
              <input
                type="url"
                value={settings.facebookUrl}
                onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                placeholder="https://facebook.com/..."
                className="w-full rounded-md border border-[#D8CBB6] px-3.5 py-2 text-sm focus:border-[#B89550] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E9E0D2]">
            {(
              [
                { key: 'heroImageUrl', label: 'Hero Banner' },
                { key: 'bedsheetBannerUrl', label: 'Bedsheets Banner' },
                { key: 'blanketBannerUrl', label: 'Blankets Banner' },
              ] as const
            ).map((b) => (
              <div key={b.key} className="space-y-2">
                <p className="text-xs font-semibold text-[#0F1E3A]">{b.label}</p>
                <div className="aspect-[16/10] overflow-hidden rounded border border-[#E9E0D2] bg-[#F4EFE6]">
                  <SafeImage src={settings[b.key]} alt={b.label} className="h-full w-full object-cover" />
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9C7C3C] hover:underline cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{uploadingImg ? 'Uploading...' : 'Change Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => handleBannerUpload(b.key, e)}
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingSettings || uploadingImg}
            className="rounded-md bg-[#0F1E3A] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#1F3B6D] disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? 'Saving Changes...' : 'Save Settings'}
          </button>
        </form>
      ) : null}
    </main>
  );
}
