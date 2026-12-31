export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  subcategories: string[];
  isSample: boolean;
  sortOrder: number;
  productCount?: number;
}

export interface ProductItem {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  subcategory: string;
  description: string;
  fabric: string;
  sizes: string[];
  colours: string[];
  price: number | null;
  images: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isPopular: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  categoryName: string;
  imageUrl: string;
  size: string;
  colour: string;
  quantity: number;
  price: number | null;
}

export interface CartEnquiryItem {
  productId: number;
  name: string;
  size: string;
  colour: string;
  quantity: number;
  price: number | null;
}

export interface EnquiryItem {
  id: number;
  enquiryType: 'product' | 'cart' | 'contact';
  customerName: string;
  mobile: string;
  categoryName: string;
  productName: string;
  quantity: number;
  message: string;
  cartItems: CartEnquiryItem[];
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export interface SiteSettings {
  id: number;
  brandName: string;
  tagline: string;
  announcementText: string;
  phone: string;
  whatsappNumber: string;
  addressLine: string;
  businessHours: string;
  instagramUrl: string;
  facebookUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  bedsheetBannerUrl: string;
  blanketBannerUrl: string;
}

export interface AdminProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'customer';
  canClaimOwnership: boolean;
}
