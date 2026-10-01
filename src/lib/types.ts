export type Product = {
  id: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  category: string;
  brand: string;
  condition: string;
  image: string;
  sellerName: string;
  sellerSlug: string;
  sellerLocation: string;
  sellerVerified?: boolean;
  lenshWhatsapp?: string;
  sizes: string[];
  stock: number;
  status: string;
  ratingAverage: number;
  ratingCount: number;
  description?: string;
  discountPercent?: number;
  specifications?: { label: string; value: string }[];
  images?: string[];
};

export type DeliveryArea = {
  id: string;
  name: string;
  amountUGX: number;
};

export type ProductReview = {
  id: string;
  stars: number;
  comment: string;
  reviewerName: string;
  verifiedPurchase?: boolean;
  createdAt: string | null;
};

export type PageResult<T> = {
  data: T[];
  meta?: { pagination?: { page: number; pageSize: number; total: number; pageCount: number } };
};

export type AdSlide = {
  id: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  priceLabel: string;
  compareAtLabel: string;
  ctaLabel: string;
  linkUrl: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
};

export type LenshUser = {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  phone?: string;
  location?: string;
  accountType?: string;
  isMarketplaceAdmin?: boolean;
};

export type Order = {
  id: string;
  productName: string;
  productImage: string;
  size: string;
  quantity: number;
  amount: number;
  currency: string;
  sellerName: string;
  deliveryStatus: string;
  paymentMethod?: string;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  currency: string;
  image: string;
  sellerName: string;
  size: string;
  quantity: number;
  stock: number;
};
