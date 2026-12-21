import { Campaign, Category, Product, StoreConfig } from '../types';
import { HTML_IMPORTED_CATALOG } from './importedHtmlCatalog';

export const BRAND_LOGO_PATH =
  '/assets/aistudio/Gemini_Generated_Image_oxjqe5oxjqe5oxjq_b04fcf9e.png';

export const BRAND_BANNER_PATH =
  '/assets/aistudio/Gemini_Generated_Image_c8h9guc8h9guc8h9_9fa71c4a.png';

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Mağaza Banner Görseli',
    url: BRAND_BANNER_PATH,
  },
  {
    label: 'Mağaza Logosu',
    url: BRAND_LOGO_PATH,
  },
];

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeName: 'F&H Store',
  announcement: '',
  tagline:
    'Evine ve Hayatına Değer Kat — Mutfak & Bıçak, Ev Tekstili, Oyuncak ve Züccaciye ürünlerini uygulama kurmadan hemen sipariş edin.',
  whatsappNumber: '905535857020',
  shopierStoreUrl: 'https://www.shopier.com',
  dolapStoreUrl: 'https://dolap.com',
  gardropsStoreUrl: 'https://www.gardrops.com',
  androidAppUrl: '',
  instagramHandle: '@fhstore03',
  tiktokUrl: 'https://www.tiktok.com/@fh_store03?is_from_webapp=1&sender_device=pc',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61584971931453',
  youtubeUrl: 'https://www.youtube.com',
  pinterestUrl: 'https://pin.it/5Hgggqxzl',
};

export const PREVIEW_CATEGORIES: Category[] = [
  {
    id: 'cat_bicak',
    name: 'Bıçaklar',
    iconKey: 'utensils',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'cat_mutfak',
    name: 'Mutfak & Bıçak',
    iconKey: 'utensils',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cat_tekstil',
    name: 'Ev Tekstili',
    iconKey: 'shirt',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'cat_oyuncak',
    name: 'Oyuncak',
    iconKey: 'gamepad',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'cat_zuccaciye',
    name: 'Züccaciye',
    iconKey: 'sparkles',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'cat_giyim',
    name: 'Giyim & Aksesuar',
    iconKey: 'shirt',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'cat_genel',
    name: 'Genel Ürünler',
    iconKey: 'tag',
    sortOrder: 7,
    active: true,
  },
];

export const PREVIEW_CAMPAIGNS: Campaign[] = [
  {
    id: 'preview_campaign_1',
    title: 'Mutfak & Ev Tekstili Ürünlerinde Açılışa Özel Fırsat',
    subtitle: 'WhatsApp ve Shopier siparişlerinde aynı gün hızlı kargo',
    badgeText: 'Yeni Sezon',
    discountPercent: 15,
    scopeType: 'all',
    targetCategoryId: '',
    targetProductIds: [],
    bannerColorHex: '#242E34',
    active: true,
    ownerId: 'preview',
  },
];

export const PREVIEW_PRODUCTS: Product[] = HTML_IMPORTED_CATALOG.products
  .filter((item) => item.active)
  .map((item) => {
    const hasDiscount = item.salePrice > 0 && item.salePrice < item.price;
    return {
      id: item.id,
      title: item.name,
      description: item.description,
      categoryId: item.categoryId,
      category: item.categoryName,
      price: hasDiscount ? item.salePrice : item.price,
      compareAtPrice: hasDiscount ? item.price : 0,
      stock: item.stock || 10,
      imageUrl: item.imageUrl,
      variants: item.variants,
      inStock: item.active && (item.stock || 10) > 0,
      featured: item.featured,
      active: item.active,
      shopierUrl: '',
      dolapUrl: '',
      gardropsUrl: '',
      whatsappNote: `${item.name} stok ve kargo bilgisi rica ederim.`,
      ownerId: 'preview',
    };
  });
