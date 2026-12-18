import { Timestamp } from 'firebase/firestore';

export interface Category {
  id: string;
  name: string;
  iconKey: string;
  sortOrder: number;
  active: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  category: string;
  price: number;
  compareAtPrice: number;
  stock: number;
  imageUrl: string;
  variants: string[];
  inStock: boolean;
  featured: boolean;
  active: boolean;
  shopierUrl: string;
  dolapUrl: string;
  gardropsUrl: string;
  whatsappNote: string;
  ownerId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CampaignScopeType = 'all' | 'category' | 'products';

export interface Campaign {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  discountPercent: number;
  scopeType: CampaignScopeType;
  targetCategoryId: string;
  targetProductIds: string[];
  bannerColorHex: string;
  active: boolean;
  ownerId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type OrderChannel = 'whatsapp' | 'shopier' | 'dolap' | 'gardrops';

export interface OrderRecord {
  id: string;
  userId: string;
  userEmail: string;
  customerName: string;
  customerPhone: string;
  customerNote: string;
  channel: OrderChannel;
  primaryProductId: string;
  itemsSummary: string;
  itemCount: number;
  totalAmount: number;
  discountApplied: number;
  status: string;
  adminNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface StoreConfig {
  storeName: string;
  announcement: string;
  tagline: string;
  whatsappNumber: string;
  shopierStoreUrl: string;
  dolapStoreUrl: string;
  gardropsStoreUrl: string;
  androidAppUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  pinterestUrl: string;
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  variant: string;
  imageUrl: string;
  quantity: number;
  shopierUrl: string;
  dolapUrl: string;
  gardropsUrl: string;
  whatsappNote: string;
}

export interface OrderReceiptLineItem {
  title: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderReceiptData {
  receiptNo: string;
  createdAtText: string;
  channel: OrderChannel;
  statusText: string;
  customerName: string;
  customerPhone: string;
  customerNote: string;
  items: OrderReceiptLineItem[];
  subtotal: number;
  discountApplied: number;
  totalAmount: number;
}

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeVariants(raw: string[]): string[] {
  const cleaned = raw
    .map((v) => v.trim().slice(0, 32))
    .filter((v) => v.length > 0)
    .slice(0, 12);
  return cleaned.length > 0 ? cleaned : ['Standart'];
}

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `item_${Date.now()}`;
}

export function sanitizeHexColor(raw: string, fallback = '#242E34'): string {
  const trimmed = raw.trim();
  return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed : fallback;
}
