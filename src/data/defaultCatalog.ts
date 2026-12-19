import { Campaign, Category, Product, StoreConfig } from '../types';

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
  whatsappNumber: '905550000000',
  shopierStoreUrl: 'https://www.shopier.com',
  dolapStoreUrl: 'https://dolap.com',
  gardropsStoreUrl: 'https://www.gardrops.com',
  androidAppUrl: '',
  instagramHandle: '@fhstore',
  tiktokUrl: 'https://www.tiktok.com',
  facebookUrl: 'https://www.facebook.com',
  youtubeUrl: 'https://www.youtube.com',
  pinterestUrl: 'https://www.pinterest.com',
};

export const PREVIEW_CATEGORIES: Category[] = [
  {
    id: 'cat_mutfak',
    name: 'Mutfak & Bıçak',
    iconKey: 'utensils',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'cat_tekstil',
    name: 'Ev Tekstili',
    iconKey: 'shirt',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cat_oyuncak',
    name: 'Oyuncak',
    iconKey: 'gamepad',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'cat_zuccaciye',
    name: 'Züccaciye',
    iconKey: 'sparkles',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'cat_giyim',
    name: 'Giyim & Aksesuar',
    iconKey: 'shirt',
    sortOrder: 5,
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

export const PREVIEW_PRODUCTS: Product[] = [
  {
    id: 'preview_mutfak_01',
    title: 'Profesyonel Paslanmaz Çelik Şef Bıçağı',
    description:
      'Dengeli sap yapısı ve keskin yüksek karbonlu paslanmaz çelik bıçak ağzı ile günlük mutfak hazırlıkları için uzun ömürlü performans.',
    categoryId: 'cat_mutfak',
    category: 'Mutfak & Bıçak',
    price: 790,
    compareAtPrice: 950,
    stock: 15,
    imageUrl: '',
    variants: ['20 cm Şef', '16 cm Santoku'],
    inStock: true,
    featured: true,
    active: true,
    shopierUrl: '',
    dolapUrl: '',
    gardropsUrl: '',
    whatsappNote: 'Şef Bıçağı stok ve kargo bilgisi rica ederim.',
    ownerId: 'preview',
  },
  {
    id: 'preview_tekstil_02',
    title: 'Doğal Yıkanmış Pamuklu Nevresim Takımı',
    description:
      'Nefes alan %100 pamuklu dokusu ve yumuşak taş tonu ile yatak odanıza sakin, ferah bir konfor kazandırır.',
    categoryId: 'cat_tekstil',
    category: 'Ev Tekstili',
    price: 1650,
    compareAtPrice: 1890,
    stock: 12,
    imageUrl: '',
    variants: ['Çift Kişilik', 'Tek Kişilik'],
    inStock: true,
    featured: true,
    active: true,
    shopierUrl: '',
    dolapUrl: '',
    gardropsUrl: '',
    whatsappNote: '',
    ownerId: 'preview',
  },
  {
    id: 'preview_oyuncak_03',
    title: 'Doğal Ahşap Kule & Eğitici Blok Seti',
    description:
      'Su bazlı güvenli boyalarla renklendirilmiş, el-göz koordinasyonunu destekleyen pürüzsüz doğal ahşap oyun seti.',
    categoryId: 'cat_oyuncak',
    category: 'Oyuncak',
    price: 540,
    compareAtPrice: 0,
    stock: 20,
    imageUrl: '',
    variants: ['24 Parça Set', '36 Parça Set'],
    inStock: true,
    featured: true,
    active: true,
    shopierUrl: '',
    dolapUrl: '',
    gardropsUrl: '',
    whatsappNote: '',
    ownerId: 'preview',
  },
  {
    id: 'preview_zuccaciye_04',
    title: 'Krem Porselen 12 Parça Günlük Yemek Takımı',
    description:
      'Zamansız kabartma kenar detayına sahip, bulaşık makinesinde yıkamaya uygun dayanıklı krem porselen servis seti.',
    categoryId: 'cat_zuccaciye',
    category: 'Züccaciye',
    price: 2150,
    compareAtPrice: 2490,
    stock: 8,
    imageUrl: '',
    variants: ['4 Kişilik (12 Parça)', '6 Kişilik (18 Parça)'],
    inStock: true,
    featured: true,
    active: true,
    shopierUrl: '',
    dolapUrl: '',
    gardropsUrl: '',
    whatsappNote: '',
    ownerId: 'preview',
  },
  {
    id: 'preview_mutfak_05',
    title: 'Doğal Akasya Ahşap Kesme & Sunum Tahtası',
    description:
      'Bıçak ağzını koruyan yoğun damarlı akasya ağacından üretilmiş, hem doğrama hem sunum için ideal mutfak tahtası.',
    categoryId: 'cat_mutfak',
    category: 'Mutfak & Bıçak',
    price: 420,
    compareAtPrice: 0,
    stock: 18,
    imageUrl: '',
    variants: ['Orta Boy (35x22 cm)', 'Büyük Boy (42x28 cm)'],
    inStock: true,
    featured: false,
    active: true,
    shopierUrl: '',
    dolapUrl: '',
    gardropsUrl: '',
    whatsappNote: '',
    ownerId: 'preview',
  },
  {
    id: 'preview_tekstil_06',
    title: 'Keten Dokulu 4’lü Mutfak & El Havlusu Seti',
    description:
      'Yüksek su emiciliğine sahip, hızlı kuruyan doğal dokulu dörtlü ev tekstili havlu seti.',
    categoryId: 'cat_tekstil',
    category: 'Ev Tekstili',
    price: 480,
    compareAtPrice: 590,
    stock: 25,
    imageUrl: '',
    variants: ['Taş Beji', 'Antrasit'],
    inStock: true,
    featured: false,
    active: true,
    shopierUrl: '',
    dolapUrl: '',
    gardropsUrl: '',
    whatsappNote: '',
    ownerId: 'preview',
  },
];
