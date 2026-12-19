import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  QueryConstraint,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  ExternalLink,
  Menu,
  Percent,
  Search,
  Share2,
  ShoppingBag,
  Smartphone,
  X,
} from 'lucide-react';
import { AdminPanelModal } from './components/AdminPanelModal';
import { CartDrawer } from './components/CartDrawer';
import {
  AndroidAppIcon,
  DolapIcon,
  FacebookIcon,
  GardropsIcon,
  InstagramIcon,
  PinterestIcon,
  ShopierIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './components/ChannelIcons';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FestiveNewYearOverlay } from './components/FestiveNewYearOverlay';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrderReceiptModal } from './components/OrderReceiptModal';
import { ProductImage } from './components/ProductImage';
import { ProductModal } from './components/ProductModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ShareModal } from './components/ShareModal';
import {
  BRAND_BANNER_PATH,
  BRAND_LOGO_PATH,
  DEFAULT_STORE_CONFIG,
  PREVIEW_CAMPAIGNS,
  PREVIEW_CATEGORIES,
  PREVIEW_PRODUCTS,
} from './data/defaultCatalog';
import {
  auth,
  buildFirestoreErrorInfo,
  db,
  OperationType,
  webDb,
} from './firebase';
import {
  Campaign,
  CartItem,
  Category,
  OrderReceiptData,
  Product,
  sanitizeHexColor,
  StoreConfig,
} from './types';
import {
  buildInstagramUrl,
  formatTRY,
  normalizeWhatsAppNumber,
  sanitizeExternalUrl,
} from './utils/orderLinks';
import { getShareableStoreUrl } from './utils/shareUtils';

const CART_STORAGE_KEY = 'fh_store_cart_v1';
const LAST_RECEIPT_STORAGE_KEY = 'fh_last_receipt_v1';
const DISCOUNT_TAB = '__indirimli__';

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

interface AndroidStoreSettings {
  storeName?: string;
  announcement?: string;
  whatsappNumber?: string;
  shopierStoreUrl?: string;
  dolapStoreUrl?: string;
  gardropsStoreUrl?: string;
  updatedAt?: StoreConfig['updatedAt'];
}

interface WebSocialSettings {
  tagline?: string;
  androidAppUrl?: string;
  instagramHandle?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  pinterestUrl?: string;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [liveCategories, setLiveCategories] = useState<Category[]>([]);
  const [hasLiveCategories, setHasLiveCategories] = useState(false);
  const [hasAnyGiyimInDb, setHasAnyGiyimInDb] = useState(false);
  const [hideDefaultGiyim, setHideDefaultGiyim] = useState<boolean>(() => {
    try {
      return localStorage.getItem('fh_hide_default_giyim_v1') === '1';
    } catch {
      return false;
    }
  });

  const [liveProducts, setLiveProducts] = useState<Product[]>([]);
  const [hasLiveProducts, setHasLiveProducts] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);

  const [liveCampaigns, setLiveCampaigns] = useState<Campaign[]>([]);
  const [hasLiveCampaigns, setHasLiveCampaigns] = useState(false);

  const [androidSettings, setAndroidSettings] = useState<AndroidStoreSettings>({});
  const [hasLiveAndroidSettings, setHasLiveAndroidSettings] = useState(false);
  const [webSettings, setWebSettings] = useState<WebSocialSettings>({});
  const [hasLiveWebConfig, setHasLiveWebConfig] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shareModalTarget, setShareModalTarget] = useState<{
    heading: string;
    text: string;
    url: string;
  } | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<OrderReceiptData | null>(null);
  const [lastReceipt, setLastReceipt] = useState<OrderReceiptData | null>(() => {
    try {
      const saved = localStorage.getItem(LAST_RECEIPT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderReceiptData) : null;
    } catch {
      return null;
    }
  });

  const handleSaveReceipt = (receipt: OrderReceiptData) => {
    setLastReceipt(receipt);
    try {
      localStorage.setItem(LAST_RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
    } catch {
      // Ignore storage errors
    }
  };

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Android Firestore Database: categories, products, campaigns, store_settings/main
  useEffect(() => {
    let activeUnsubCategories: (() => void) | null = null;
    let activeUnsubProducts: (() => void) | null = null;
    let activeUnsubCampaigns: (() => void) | null = null;

    const subscribeCategories = (useActiveFilter: boolean) => {
      const constraints: QueryConstraint[] = useActiveFilter
        ? [where('active', '==', true), limit(50)]
        : [limit(50)];
      const q = query(collection(db, 'categories'), ...constraints);
      activeUnsubCategories = onSnapshot(
        q,
        (snapshot) => {
          const allDocs = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              iconKey: String(data.iconKey || 'tag'),
              sortOrder: Number(data.sortOrder ?? 0),
              active: data.active !== undefined ? Boolean(data.active) : true,
              createdAt: data.createdAt ?? null,
              updatedAt: data.updatedAt ?? null,
            };
          });
          setHasAnyGiyimInDb(
            allDocs.some((c) => c.name.toLocaleLowerCase('tr-TR').includes('giyim'))
          );
          const items: Category[] = allDocs.filter((c) => c.name.length > 0 && c.active);
          items.sort((a, b) => a.sortOrder - b.sortOrder);
          setHasLiveCategories(!snapshot.empty);
          setLiveCategories(items);
        },
        (error) => {
          const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'categories');
          console.error('Firestore Error: ', JSON.stringify(info));
          if (useActiveFilter) {
            activeUnsubCategories?.();
            subscribeCategories(false);
          }
        }
      );
    };

    const subscribeProducts = (mode: 'active' | 'price' | 'all') => {
      const constraints: QueryConstraint[] =
        mode === 'active'
          ? [where('active', '==', true), limit(100)]
          : mode === 'price'
            ? [where('price', '>=', 0), limit(100)]
            : [limit(100)];
      const q = query(collection(db, 'products'), ...constraints);
      activeUnsubProducts = onSnapshot(
        q,
        (snapshot) => {
          const items: Product[] = snapshot.docs
            .map((d) => {
              const data = d.data();
              const rawPrice = Number(data.price ?? 0);
              const rawSalePrice = Number(data.salePrice ?? 0);
              const hasValidSale = rawSalePrice > 0 && rawSalePrice < rawPrice;
              const sellingPrice = hasValidSale
                ? rawSalePrice
                : rawSalePrice > 0
                  ? rawSalePrice
                  : rawPrice;
              const comparePrice = hasValidSale
                ? rawPrice
                : Number(data.compareAtPrice ?? data.oldPrice ?? 0);

              const stock = Number(
                data.stock !== undefined
                  ? data.stock
                  : data.inStock === false
                    ? 0
                    : 10
              );
              const active = data.active !== undefined ? Boolean(data.active) : true;
              const rawVariants = Array.isArray(data.variants)
                ? data.variants
                : Array.isArray(data.sizes)
                  ? data.sizes
                  : ['Standart'];

              return {
                id: d.id,
                title: String(data.name || data.title || ''),
                description: String(data.description || ''),
                categoryId: String(data.categoryId || ''),
                category: String(data.categoryName || data.category || 'Genel'),
                price: sellingPrice,
                compareAtPrice: comparePrice,
                stock,
                imageUrl: String(data.imageUrl || data.image || data.photoUrl || ''),
                variants: rawVariants.map(String),
                inStock: active && (data.inStock !== undefined ? Boolean(data.inStock) && stock > 0 : stock > 0),
                featured: Boolean(data.featured),
                active,
                shopierUrl: String(data.shopierUrl || data.storeUrl || ''),
                dolapUrl: String(data.dolapUrl || ''),
                gardropsUrl: String(data.gardropsUrl || ''),
                whatsappNote: String(data.whatsappNote || ''),
                ownerId: String(data.ownerId || ''),
                createdAt: data.createdAt ?? null,
                updatedAt: data.updatedAt ?? null,
              };
            })
            .filter((p) => p.active && p.title.length > 0);

          items.sort((a, b) => {
            const ta = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
            const tb = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
          setHasLiveProducts(!snapshot.empty);
          setLiveProducts(items);
          setProductsLoading(false);
        },
        (error) => {
          const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'products');
          console.error('Firestore Error: ', JSON.stringify(info));
          if (mode === 'active') {
            activeUnsubProducts?.();
            subscribeProducts('price');
          } else if (mode === 'price') {
            activeUnsubProducts?.();
            subscribeProducts('all');
          } else {
            setProductsLoading(false);
          }
        }
      );
    };

    const subscribeCampaigns = (mode: 'active' | 'discount' | 'all') => {
      const constraints: QueryConstraint[] =
        mode === 'active'
          ? [where('active', '==', true), limit(20)]
          : mode === 'discount'
            ? [where('discountPercent', '>=', 0), limit(20)]
            : [limit(20)];
      const q = query(collection(db, 'campaigns'), ...constraints);
      activeUnsubCampaigns = onSnapshot(
        q,
        (snapshot) => {
          const items: Campaign[] = snapshot.docs.map((d) => {
            const data = d.data();
            const discountPercent = Number(data.discountPercent ?? 0);
            const scopeType =
              data.scopeType === 'category' || data.scopeType === 'products'
                ? data.scopeType
                : 'all';
            return {
              id: d.id,
              title: String(data.title || ''),
              subtitle: String(data.subtitle || ''),
              badgeText: String(
                data.badgeText || (discountPercent > 0 ? `%${discountPercent} İndirim` : 'Kampanya')
              ),
              discountPercent,
              scopeType,
              targetCategoryId: String(data.targetCategoryId || ''),
              targetProductIds: Array.isArray(data.targetProductIds)
                ? data.targetProductIds.map(String)
                : [],
              bannerColorHex: sanitizeHexColor(String(data.bannerColorHex || ''), '#242E34'),
              active: Boolean(data.active),
              ownerId: String(data.ownerId || ''),
              createdAt: data.createdAt ?? null,
              updatedAt: data.updatedAt ?? null,
            };
          });
          setHasLiveCampaigns(!snapshot.empty);
          setLiveCampaigns(items);
        },
        (error) => {
          const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'campaigns');
          console.error('Firestore Error: ', JSON.stringify(info));
          if (mode === 'active') {
            activeUnsubCampaigns?.();
            subscribeCampaigns('discount');
          } else if (mode === 'discount') {
            activeUnsubCampaigns?.();
            subscribeCampaigns('all');
          }
        }
      );
    };

    subscribeCategories(true);
    subscribeProducts('active');
    subscribeCampaigns('active');

    const unsubAndroidSettings = onSnapshot(
      doc(db, 'store_settings', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setHasLiveAndroidSettings(true);
          setAndroidSettings({
            storeName: data.storeName ? String(data.storeName) : undefined,
            announcement: data.announcement !== undefined ? String(data.announcement) : '',
            whatsappNumber:
              data.whatsappNumber !== undefined ? String(data.whatsappNumber) : undefined,
            shopierStoreUrl:
              data.shopierStoreUrl !== undefined ? String(data.shopierStoreUrl) : undefined,
            dolapStoreUrl:
              data.dolapProfileUrl !== undefined
                ? String(data.dolapProfileUrl)
                : data.dolapStoreUrl !== undefined
                  ? String(data.dolapStoreUrl)
                  : undefined,
            gardropsStoreUrl:
              data.gardropsProfileUrl !== undefined
                ? String(data.gardropsProfileUrl)
                : data.gardropsStoreUrl !== undefined
                  ? String(data.gardropsStoreUrl)
                  : undefined,
            updatedAt: data.updatedAt ?? null,
          });
        } else {
          setHasLiveAndroidSettings(false);
          setAndroidSettings({});
        }
      },
      (error) => {
        const info = buildFirestoreErrorInfo(error, OperationType.GET, 'store_settings/main');
        console.error('Firestore Error: ', JSON.stringify(info));
      }
    );

    const unsubWebConfig = onSnapshot(
      doc(webDb, 'storeConfig', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setHasLiveWebConfig(true);
          setWebSettings({
            tagline: data.tagline ? String(data.tagline) : undefined,
            androidAppUrl:
              data.androidAppUrl !== undefined ? String(data.androidAppUrl) : undefined,
            instagramHandle:
              data.instagramHandle !== undefined ? String(data.instagramHandle) : undefined,
            tiktokUrl: data.tiktokUrl !== undefined ? String(data.tiktokUrl) : undefined,
            facebookUrl: data.facebookUrl !== undefined ? String(data.facebookUrl) : undefined,
            youtubeUrl: data.youtubeUrl !== undefined ? String(data.youtubeUrl) : undefined,
            pinterestUrl:
              data.pinterestUrl !== undefined ? String(data.pinterestUrl) : undefined,
          });
        } else {
          setHasLiveWebConfig(false);
          setWebSettings({});
        }
      },
      (error) => {
        const info = buildFirestoreErrorInfo(error, OperationType.GET, 'storeConfig/main');
        console.error('Firestore Error: ', JSON.stringify(info));
      }
    );

    return () => {
      activeUnsubCategories?.();
      activeUnsubProducts?.();
      activeUnsubCampaigns?.();
      unsubAndroidSettings();
      unsubWebConfig();
    };
  }, []);

  const storeConfig: StoreConfig = useMemo(
    () => ({
      storeName: androidSettings.storeName ?? DEFAULT_STORE_CONFIG.storeName,
      announcement: androidSettings.announcement ?? DEFAULT_STORE_CONFIG.announcement,
      tagline: webSettings.tagline ?? DEFAULT_STORE_CONFIG.tagline,
      whatsappNumber: androidSettings.whatsappNumber ?? DEFAULT_STORE_CONFIG.whatsappNumber,
      shopierStoreUrl: androidSettings.shopierStoreUrl ?? DEFAULT_STORE_CONFIG.shopierStoreUrl,
      dolapStoreUrl: androidSettings.dolapStoreUrl ?? DEFAULT_STORE_CONFIG.dolapStoreUrl,
      gardropsStoreUrl:
        androidSettings.gardropsStoreUrl ?? DEFAULT_STORE_CONFIG.gardropsStoreUrl,
      androidAppUrl: webSettings.androidAppUrl ?? DEFAULT_STORE_CONFIG.androidAppUrl,
      instagramHandle: webSettings.instagramHandle ?? DEFAULT_STORE_CONFIG.instagramHandle,
      tiktokUrl: webSettings.tiktokUrl ?? DEFAULT_STORE_CONFIG.tiktokUrl,
      facebookUrl: webSettings.facebookUrl ?? DEFAULT_STORE_CONFIG.facebookUrl,
      youtubeUrl: webSettings.youtubeUrl ?? DEFAULT_STORE_CONFIG.youtubeUrl,
      pinterestUrl: webSettings.pinterestUrl ?? DEFAULT_STORE_CONFIG.pinterestUrl,
      updatedAt: androidSettings.updatedAt ?? null,
    }),
    [androidSettings, webSettings]
  );

  const rawProducts = hasLiveProducts ? liveProducts : PREVIEW_PRODUCTS;
  const campaigns = hasLiveCampaigns ? liveCampaigns : PREVIEW_CAMPAIGNS;
  const activeCampaign = useMemo(
    () => campaigns.find((c) => c.active) || null,
    [campaigns]
  );

  // Apply active campaign discounts when eligible and product has no lower salePrice already
  const products = useMemo(() => {
    if (!activeCampaign || activeCampaign.discountPercent <= 0) return rawProducts;
    return rawProducts.map((product) => {
      if (product.compareAtPrice > product.price) return product;
      const applies =
        activeCampaign.scopeType === 'all' ||
        (activeCampaign.scopeType === 'category' &&
          product.categoryId === activeCampaign.targetCategoryId) ||
        (activeCampaign.scopeType === 'products' &&
          activeCampaign.targetProductIds.includes(product.id));
      if (!applies) return product;
      const discounted = Math.max(
        1,
        Math.round(product.price * (1 - activeCampaign.discountPercent / 100))
      );
      return {
        ...product,
        compareAtPrice: product.price,
        price: discounted,
      };
    });
  }, [rawProducts, activeCampaign]);

  useEffect(() => {
    const syncPreference = () => {
      try {
        setHideDefaultGiyim(localStorage.getItem('fh_hide_default_giyim_v1') === '1');
      } catch {
        // Ignore storage errors
      }
    };
    window.addEventListener('fh-categories-preference-changed', syncPreference);
    return () => window.removeEventListener('fh-categories-preference-changed', syncPreference);
  }, []);

  useEffect(() => {
    if (
      !authReady ||
      !user?.emailVerified ||
      user.email !== 'fhstore003@gmail.com' ||
      !hasLiveCategories ||
      hasAnyGiyimInDb ||
      hideDefaultGiyim
    ) {
      return;
    }
    try {
      if (localStorage.getItem('fh_seeded_giyim_v1') === '1') return;
    } catch {
      // Ignore storage errors
    }

    const seedGiyim = async () => {
      try {
        const existingSnap = await getDoc(doc(db, 'categories', 'cat_giyim'));
        if (!existingSnap.exists()) {
          await setDoc(doc(db, 'categories', 'cat_giyim'), {
            name: 'Giyim & Aksesuar',
            iconKey: 'shirt',
            sortOrder: liveCategories.length + 1,
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        try {
          localStorage.setItem('fh_seeded_giyim_v1', '1');
        } catch {
          // Ignore storage errors
        }
      } catch {
        // Ignore background seed failure if permissions are restricted
      }
    };
    void seedGiyim();
  }, [authReady, user, hasLiveCategories, hasAnyGiyimInDb, hideDefaultGiyim, liveCategories.length]);

  const categoriesList = hasLiveCategories ? liveCategories : PREVIEW_CATEGORIES;

  const categoryTabs = useMemo(() => {
    const names = categoriesList.map((c) => c.name).filter(Boolean);
    const productCatNames = products.map((p) => p.category).filter(Boolean);
    const merged = Array.from(new Set([...names, ...productCatNames]));
    const hasGiyimTab = merged.some((n) => n.toLocaleLowerCase('tr-TR').includes('giyim'));
    if (!hasGiyimTab && !hasAnyGiyimInDb && !hideDefaultGiyim) {
      merged.push('Giyim & Aksesuar');
    }
    return ['Tümü', ...merged];
  }, [categoriesList, products, hasAnyGiyimInDb, hideDefaultGiyim]);

  const discountedCount = useMemo(
    () => products.filter((p) => p.compareAtPrice > p.price).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    const list = products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'Tümü'
          ? true
          : selectedCategory === DISCOUNT_TAB
            ? p.compareAtPrice > p.price
            : p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.title.toLocaleLowerCase('tr-TR').includes(q) ||
        p.category.toLocaleLowerCase('tr-TR').includes(q) ||
        p.description.toLocaleLowerCase('tr-TR').includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortOrder === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (selectedCategory === DISCOUNT_TAB) {
      return [...list].sort((a, b) => {
        const pctA =
          a.compareAtPrice > a.price ? (a.compareAtPrice - a.price) / a.compareAtPrice : 0;
        const pctB =
          b.compareAtPrice > b.price ? (b.compareAtPrice - b.price) / b.compareAtPrice : 0;
        return pctB - pctA;
      });
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selectedCategory, searchQuery, sortOrder]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (product: Product, variant: string, quantity: number) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === variant
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: Math.min(20, updated[existingIdx].quantity + quantity),
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          variant,
          imageUrl: product.imageUrl,
          quantity,
          shopierUrl: product.shopierUrl,
          dolapUrl: product.dolapUrl,
          gardropsUrl: product.gardropsUrl,
          whatsappNote: product.whatsappNote,
        },
      ];
    });
  };

  const handleUpdateCartQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.variant === variant) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
  };

  const whatsappDirectPhone = normalizeWhatsAppNumber(storeConfig.whatsappNumber);
  const whatsappDirectUrl = whatsappDirectPhone
    ? `https://wa.me/${whatsappDirectPhone}?text=${encodeURIComponent(
        `Merhaba ${storeConfig.storeName}, ürünleriniz hakkında bilgi almak istiyorum.`
      )}`
    : '';
  const shopierStoreUrl = sanitizeExternalUrl(storeConfig.shopierStoreUrl);
  const dolapStoreUrl = sanitizeExternalUrl(storeConfig.dolapStoreUrl);
  const gardropsStoreUrl = sanitizeExternalUrl(storeConfig.gardropsStoreUrl);
  const androidAppUrl = sanitizeExternalUrl(storeConfig.androidAppUrl);
  const instagramUrl = buildInstagramUrl(storeConfig.instagramHandle);
  const tiktokUrl = sanitizeExternalUrl(storeConfig.tiktokUrl);
  const facebookUrl = sanitizeExternalUrl(storeConfig.facebookUrl);
  const youtubeUrl = sanitizeExternalUrl(storeConfig.youtubeUrl);
  const pinterestUrl = sanitizeExternalUrl(storeConfig.pinterestUrl);

  const announcementBannerTitle = (
    activeCampaign?.title || storeConfig.announcement || ''
  ).replace(/seçkisinde/gi, 'Ürünlerinde');
  const announcementBannerSubtitle = activeCampaign?.subtitle || '';

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F8F6F1] text-[#242E34]">
        {announcementBannerTitle && !bannerDismissed && (
          <div className="flex min-h-[38px] items-center justify-between bg-[#242E34] px-4 py-1.5 text-xs text-white sm:px-8">
            <div className="mx-auto flex items-center gap-2 text-center">
              <span className="font-semibold">{announcementBannerTitle}</span>
              {announcementBannerSubtitle && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-[#D99B78]">
                    ·
                  </span>
                  <span className="hidden sm:inline text-white/85">
                    {announcementBannerSubtitle}
                  </span>
                </>
              )}
              {discountedCount > 0 && (
                <a
                  href="#koleksiyon"
                  onClick={() => setSelectedCategory(DISCOUNT_TAB)}
                  className="ml-1.5 inline-flex items-center gap-1 font-semibold text-[#FDE68A] underline underline-offset-2 hover:text-white whitespace-nowrap shrink-0"
                >
                  <span>İndirimleri Gör</span>
                  <span className="tabular-nums">({discountedCount})</span>
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="ml-3 flex h-7 w-7 shrink-0 items-center justify-center rounded text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Kampanya duyurusunu kapat"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-[#F8F6F1]/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-8">
            <a
              href="#top"
              className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[#242E34] whitespace-nowrap shrink-0"
            >
              <img
                src={BRAND_LOGO_PATH}
                alt={storeConfig.storeName}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-lg border border-[#E4DFD5] object-cover"
              />
              <span>{storeConfig.storeName}</span>
            </a>

            <nav
              aria-label="Ana gezinme"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#555D63]"
            >
              <a
                href="#koleksiyon"
                className="hover:text-[#242E34] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Kategoriler
              </a>
              <a
                href="#siparis-kanallari"
                className="hover:text-[#242E34] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Sipariş Kanalları
              </a>
              <a
                href="#ana-ekrana-ekle"
                className="hover:text-[#242E34] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Ana Ekrana Ekle
              </a>
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="hover:text-[#242E34] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Yönetim Paneli
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCD6C8] bg-white text-[#242E34] md:hidden"
                aria-label="Menüyü aç veya kapat"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#242E34] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A2227] whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">Sepetim ({totalCartCount})</span>
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-[#E4DFD5] bg-white px-4 py-3 md:hidden">
              <div className="flex flex-col gap-2 text-sm font-medium text-[#242E34]">
                <a
                  href="#koleksiyon"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-[#F8F6F1]"
                >
                  Koleksiyon
                </a>
                <a
                  href="#siparis-kanallari"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-[#F8F6F1]"
                >
                  Sipariş Kanalları
                </a>
                <a
                  href="#ana-ekrana-ekle"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-[#F8F6F1]"
                >
                  Ana Ekrana Ekle
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShareModalTarget({
                      heading: 'Mağazayı Arkadaşına Öner',
                      text: `${storeConfig.storeName} — Evine ve Hayatına Değer Kat`,
                      url: getShareableStoreUrl(),
                    });
                  }}
                  className="rounded-lg px-3 py-2 text-left hover:bg-[#F8F6F1]"
                >
                  Mağazayı Paylaş
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsAdminOpen(true);
                  }}
                  className="rounded-lg px-3 py-2 text-left hover:bg-[#F8F6F1]"
                >
                  Yönetim Paneli
                </button>
              </div>
            </div>
          )}
        </header>

        <main id="top">
          {/* Section 1: Storefront Hero with Top Channel Strip & Compact Brand Banner */}
          <section className="mx-auto max-w-6xl px-4 pt-4 pb-6 sm:px-8 sm:pt-5 sm:pb-7">
            <div className="overflow-hidden rounded-2xl border border-[#E4DFD5] bg-white">
              {/* Top of Banner: All Social Media & Order App Icons in One Compact Row */}
              <div className="flex flex-nowrap items-center justify-between gap-1 overflow-x-auto border-b border-[#ECE8DE] bg-[#FCFBF8] px-3 py-2 sm:px-5">
                <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      title="Instagram"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <InstagramIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">Instagram</span>
                    </a>
                  )}
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      title="Facebook"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <FacebookIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">Facebook</span>
                    </a>
                  )}
                  {tiktokUrl && (
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="TikTok"
                      title="TikTok"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <TikTokIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">TikTok</span>
                    </a>
                  )}
                  {pinterestUrl && (
                    <a
                      href={pinterestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Pinterest"
                      title="Pinterest"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <PinterestIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">Pinterest</span>
                    </a>
                  )}
                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      title="YouTube"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <YouTubeIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">YouTube</span>
                    </a>
                  )}
                </div>

                <span className="mx-1 h-5 w-px shrink-0 bg-[#E4DFD5]" aria-hidden="true" />

                <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5">
                  {shopierStoreUrl && (
                    <a
                      href={shopierStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Shopier"
                      title="Shopier"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <ShopierIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">Shopier</span>
                    </a>
                  )}
                  {dolapStoreUrl && (
                    <a
                      href={dolapStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Dolap"
                      title="Dolap"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <DolapIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">Dolap</span>
                    </a>
                  )}
                  {gardropsStoreUrl && (
                    <a
                      href={gardropsStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Gardrops"
                      title="Gardrops"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#E4DFD5] bg-white text-[11px] font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] lg:w-auto lg:px-2"
                    >
                      <GardropsIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">Gardrops</span>
                    </a>
                  )}
                  {whatsappDirectUrl && (
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      title="WhatsApp"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#25D366]/40 bg-[#F0FDF4] text-[11px] font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7] lg:w-auto lg:px-2"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span className="hidden lg:inline whitespace-nowrap">WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="h-[200px] sm:h-[270px] md:h-[330px] lg:h-[390px] w-full overflow-hidden border-b border-[#ECE8DE] bg-[#F8F6F1]">
                <img
                  src={BRAND_BANNER_PATH}
                  alt="F&H Store — Mutfak & Bıçak, Ev Tekstili, Oyuncak, Züccaciye"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="grid grid-cols-1 items-center gap-4 px-5 py-4 sm:px-7 sm:py-5 lg:grid-cols-12 lg:px-8">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold tracking-wide text-[#A8623B]">
                    Evine ve Hayatına Değer Kat
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-medium leading-tight tracking-tight text-[#242E34] text-balance sm:text-3xl">
                    Mutfak &amp; Bıçak, Ev Tekstili, Oyuncak ve Züccaciye vitrini.
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#555D63]">
                    {storeConfig.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
                  <a
                    href="#koleksiyon"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#242E34] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1A2227] whitespace-nowrap shrink-0"
                  >
                    <span>Koleksiyonu İncele</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setShareModalTarget({
                        heading: 'Mağazayı Arkadaşına Öner',
                        text: `${storeConfig.storeName} — Evine ve Hayatına Değer Kat`,
                        url: getShareableStoreUrl(),
                      })
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-4 py-2 text-sm font-medium text-[#242E34] transition-colors hover:bg-[#F8F6F1] whitespace-nowrap shrink-0"
                  >
                    <Share2 className="h-4 w-4 text-[#A8623B]" aria-hidden="true" />
                    <span>Mağazayı Paylaş</span>
                  </button>
                  <PWAInstallButton variant="secondary" alwaysShowGuideTrigger />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Featured & Live Collection Catalog */}
          <section id="koleksiyon" className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
            <div className="flex flex-col gap-4 border-b border-[#E4DFD5] pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#242E34] sm:text-3xl">
                  Güncel Vitrin Ürünleri
                </h2>
                <p className="mt-1 text-sm text-[#555D63]">
                  {hasLiveProducts
                    ? `${filteredProducts.length} ürün Android mağaza veritabanıyla canlı eşzamanlı listeleniyor.`
                    : `${filteredProducts.length} vitrin ürünü gösteriliyor · Android veya Web Yönetim Panelinden ürün eklediğinizde anında güncellenir.`}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8980]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ürün veya kategori ara..."
                    aria-label="Ürün veya kategori ara"
                    className="min-h-[42px] w-full rounded-lg border border-[#DCD6C8] bg-white pl-9 pr-3 text-sm text-[#242E34] placeholder:text-[#8C8980] focus:border-[#242E34] focus:outline-none sm:w-56"
                  />
                </div>

                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  aria-label="Sıralama"
                  className="min-h-[42px] rounded-lg border border-[#DCD6C8] bg-white px-3 text-sm font-medium text-[#242E34] focus:border-[#242E34] focus:outline-none"
                >
                  <option value="featured">Öne Çıkanlar</option>
                  <option value="price-asc">Fiyat: Artan</option>
                  <option value="price-desc">Fiyat: Azalan</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('Tümü')}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === 'Tümü'
                    ? 'bg-[#242E34] text-white'
                    : 'border border-[#E4DFD5] bg-white text-[#555D63] hover:bg-[#EFECE4] hover:text-[#242E34]'
                }`}
              >
                Tümü
              </button>

              {discountedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(DISCOUNT_TAB)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === DISCOUNT_TAB
                      ? 'bg-[#B91C1C] text-white'
                      : 'border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]'
                  }`}
                >
                  <Percent className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>İndirimli Ürünler</span>
                  <span className="tabular-nums opacity-90">({discountedCount})</span>
                </button>
              )}

              {categoryTabs
                .filter((cat) => cat !== 'Tümü')
                .map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#242E34] text-white'
                          : 'border border-[#E4DFD5] bg-white text-[#555D63] hover:bg-[#EFECE4] hover:text-[#242E34]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
            </div>

            {productsLoading ? (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-96 animate-pulse rounded-xl border border-[#E4DFD5] bg-white p-4"
                  />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="mt-8 rounded-xl border border-[#E4DFD5] bg-white p-12 text-center">
                <p className="text-base font-medium text-[#242E34]">
                  Aradığınız kriterlere uygun ürün bulunamadı.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Tümü');
                    setSearchQuery('');
                  }}
                  className="mt-4 rounded-lg border border-[#DCD6C8] px-4 py-2 text-xs font-semibold text-[#242E34] hover:bg-[#F8F6F1]"
                >
                  Filtreleri Temizle
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {filteredProducts.map((product) => {
                  const defaultVariant = product.variants[0] || 'Standart';
                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#E4DFD5] bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE4] text-left focus-visible:outline-2 focus-visible:outline-[#242E34]"
                        aria-label={`${product.title} detaylarını gör`}
                      >
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.title}
                          category={product.category}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#555D63]">
                            <span className="text-[#A8623B] font-medium">{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className={product.inStock ? 'text-[#242E34]' : 'text-[#991B1B]'}>
                              {product.inStock ? 'Stokta Var' : 'Tükendi'}
                            </span>
                          </div>

                          <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#242E34]">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="text-left hover:underline underline-offset-4"
                            >
                              {product.title}
                            </button>
                          </h3>

                          <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                            <span className="text-base font-semibold tabular-nums text-[#242E34]">
                              {formatTRY(product.price)}
                            </span>
                            {product.compareAtPrice > product.price && (
                              <>
                                <span className="text-xs tabular-nums text-[#8C8980] line-through">
                                  {formatTRY(product.compareAtPrice)}
                                </span>
                                <span className="text-xs font-semibold tabular-nums text-[#B91C1C]">
                                  · %
                                  {Math.round(
                                    ((product.compareAtPrice - product.price) /
                                      product.compareAtPrice) *
                                      100
                                  )}{' '}
                                  indirim
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#F0ECE2] pt-4">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="min-h-[42px] rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1] whitespace-nowrap"
                          >
                            İncele &amp; Sipariş
                          </button>
                          <button
                            type="button"
                            disabled={!product.inStock}
                            onClick={() => handleAddToCart(product, defaultVariant, 1)}
                            className="min-h-[42px] rounded-lg bg-[#242E34] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A2227] disabled:cursor-not-allowed disabled:bg-[#C2BFB8] whitespace-nowrap"
                          >
                            {product.inStock ? 'Sepete Ekle' : 'Tükendi'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 3: Order Channels & PWA Add-to-Home-Screen */}
          <section
            id="siparis-kanallari"
            className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="rounded-2xl border border-[#E4DFD5] bg-white p-7 sm:p-9 lg:col-span-7">
                <h2 className="font-display text-2xl font-medium text-[#242E34]">
                  Uygulama Kurmadan Sipariş Kanalları
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#555D63]">
                  iPhone veya masaüstü tarayıcıdan beğendiğiniz ürünü seçip doğrudan aşağıdaki resmi mağaza kanallarımızdan siparişinizi tamamlayabilirsiniz.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {whatsappDirectUrl && (
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-[#25D366]/35 bg-[#F0FDF4] px-4 py-3.5 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]"
                    >
                      <span className="flex items-center gap-2.5">
                        <WhatsAppIcon className="h-5 w-5 shrink-0" />
                        <span>WhatsApp Sipariş</span>
                      </span>
                      <ExternalLink className="h-4 w-4 opacity-70" aria-hidden="true" />
                    </a>
                  )}

                  {shopierStoreUrl && (
                    <a
                      href={shopierStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] px-4 py-3.5 text-sm font-semibold text-[#242E34] transition-colors hover:bg-[#EFECE4]"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShopierIcon className="h-5 w-5 shrink-0" />
                        <span>Shopier Mağaza</span>
                      </span>
                      <ExternalLink className="h-4 w-4 text-[#555D63]" aria-hidden="true" />
                    </a>
                  )}

                  {dolapStoreUrl && (
                    <a
                      href={dolapStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] px-4 py-3.5 text-sm font-semibold text-[#242E34] transition-colors hover:bg-[#EFECE4]"
                    >
                      <span className="flex items-center gap-2.5">
                        <DolapIcon className="h-5 w-5 shrink-0" />
                        <span>Dolap Mağazamız</span>
                      </span>
                      <ExternalLink className="h-4 w-4 text-[#555D63]" aria-hidden="true" />
                    </a>
                  )}

                  {gardropsStoreUrl && (
                    <a
                      href={gardropsStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] px-4 py-3.5 text-sm font-semibold text-[#242E34] transition-colors hover:bg-[#EFECE4]"
                    >
                      <span className="flex items-center gap-2.5">
                        <GardropsIcon className="h-5 w-5 shrink-0" />
                        <span>Gardrops Mağazamız</span>
                      </span>
                      <ExternalLink className="h-4 w-4 text-[#555D63]" aria-hidden="true" />
                    </a>
                  )}
                </div>

                {(instagramUrl || tiktokUrl || facebookUrl || pinterestUrl || youtubeUrl) && (
                  <div className="mt-6 border-t border-[#ECE8DE] pt-5">
                    <p className="text-xs font-semibold text-[#555D63]">
                      Sosyal Medya Hesaplarımız
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      {instagramUrl && (
                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                        >
                          <InstagramIcon className="h-4 w-4" />
                          <span>Instagram</span>
                        </a>
                      )}
                      {facebookUrl && (
                        <a
                          href={facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                        >
                          <FacebookIcon className="h-4 w-4" />
                          <span>Facebook</span>
                        </a>
                      )}
                      {tiktokUrl && (
                        <a
                          href={tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                        >
                          <TikTokIcon className="h-4 w-4" />
                          <span>TikTok</span>
                        </a>
                      )}
                      {pinterestUrl && (
                        <a
                          href={pinterestUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                        >
                          <PinterestIcon className="h-4 w-4" />
                          <span>Pinterest</span>
                        </a>
                      )}
                      {youtubeUrl && (
                        <a
                          href={youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                        >
                          <YouTubeIcon className="h-4 w-4" />
                          <span>YouTube</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div
                id="ana-ekrana-ekle"
                className="flex flex-col justify-between rounded-2xl border border-[#242E34] bg-[#242E34] p-7 text-white sm:p-9 lg:col-span-5"
              >
                <div>
                  <Smartphone className="h-6 w-6 text-[#D99B78]" aria-hidden="true" />
                  <h2 className="mt-4 font-display text-2xl font-medium">
                    Telefonunuza Uygulama Gibi Ekleyin
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    iPhone (Safari) veya Android (Chrome) cihazınızda tarayıcı menüsünden “Ana Ekrana Ekle” seçeneğini kullanarak mağazamıza her zaman tek dokunuşla ulaşabilirsiniz.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <PWAInstallButton variant="secondary" alwaysShowGuideTrigger />
                  {androidAppUrl && (
                    <a
                      href={androidAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                    >
                      <AndroidAppIcon className="h-4 w-4 shrink-0" />
                      <span>Android Uygulamasını İndir</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-[#E4DFD5] bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-8 text-xs text-[#555D63] md:flex-row md:items-center sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={BRAND_LOGO_PATH}
                alt={storeConfig.storeName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-md border border-[#E4DFD5] object-cover"
              />
              <span className="font-semibold text-[#242E34]">{storeConfig.storeName}</span>
              <span aria-hidden="true">·</span>
              <span>Evine ve Hayatına Değer Kat</span>
              <span aria-hidden="true">·</span>
              <span>© {new Date().getFullYear()}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              )}
              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <TikTokIcon className="h-4 w-4" />
                </a>
              )}
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>
              )}
              {pinterestUrl && (
                <a
                  href={pinterestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pinterest"
                  title="Pinterest"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <PinterestIcon className="h-4 w-4" />
                </a>
              )}
              {youtubeUrl && (
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  title="YouTube"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <YouTubeIcon className="h-4 w-4" />
                </a>
              )}
              {whatsappDirectUrl && (
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#25D366]/35 bg-[#F0FDF4] text-[#166534] transition-colors hover:bg-[#DCFCE7]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                </a>
              )}
              {shopierStoreUrl && (
                <a
                  href={shopierStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Shopier"
                  title="Shopier"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <ShopierIcon className="h-4 w-4" />
                </a>
              )}
              {dolapStoreUrl && (
                <a
                  href={dolapStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Dolap"
                  title="Dolap"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <DolapIcon className="h-4 w-4" />
                </a>
              )}
              {gardropsStoreUrl && (
                <a
                  href={gardropsStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Gardrops"
                  title="Gardrops"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
                >
                  <GardropsIcon className="h-4 w-4" />
                </a>
              )}
            </div>

            <div className="flex items-center gap-5">
              <a href="#koleksiyon" className="hover:text-[#242E34]">
                Koleksiyon
              </a>
              <button
                type="button"
                onClick={() =>
                  setShareModalTarget({
                    heading: 'Mağazayı Arkadaşına Öner',
                    text: `${storeConfig.storeName} — Evine ve Hayatına Değer Kat`,
                    url: getShareableStoreUrl(),
                  })
                }
                className="inline-flex items-center gap-1.5 font-medium text-[#242E34] hover:underline underline-offset-4"
              >
                <Share2 className="h-3.5 w-3.5 text-[#A8623B]" aria-hidden="true" />
                <span>Paylaş</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="font-medium text-[#242E34] hover:underline underline-offset-4"
              >
                Mağaza Yönetimi
              </button>
            </div>
          </div>
        </footer>

        <ProductModal
          product={selectedProduct}
          storeConfig={storeConfig}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onShareProduct={(product) =>
            setShareModalTarget({
              heading: 'Ürünü Arkadaşına Öner',
              text: `${storeConfig.storeName} mağazasında "${product.title}" (${formatTRY(product.price)}) ürününü incele:`,
              url: getShareableStoreUrl(),
            })
          }
          onSaveReceipt={handleSaveReceipt}
          onOpenReceipt={(receipt) => setActiveReceipt(receipt)}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={cart}
          storeConfig={storeConfig}
          lastReceipt={lastReceipt}
          onSaveReceipt={handleSaveReceipt}
          onOpenReceipt={(receipt) => setActiveReceipt(receipt)}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCart([])}
        />

        <AdminPanelModal
          isOpen={isAdminOpen}
          user={user}
          authReady={authReady}
          categories={categoriesList}
          products={products}
          campaigns={campaigns}
          storeConfig={storeConfig}
          hasLiveCategories={hasLiveCategories}
          hasLiveProducts={hasLiveProducts}
          hasLiveAndroidSettings={hasLiveAndroidSettings}
          hasLiveWebConfig={hasLiveWebConfig}
          onOpenReceipt={(receipt) => setActiveReceipt(receipt)}
          onClose={() => setIsAdminOpen(false)}
        />

        <ShareModal
          isOpen={Boolean(shareModalTarget)}
          onClose={() => setShareModalTarget(null)}
          storeName={storeConfig.storeName}
          heading={shareModalTarget?.heading}
          shareText={shareModalTarget?.text || ''}
          shareUrl={shareModalTarget?.url || getShareableStoreUrl()}
        />

        <OrderReceiptModal
          receipt={activeReceipt}
          storeConfig={storeConfig}
          onClose={() => setActiveReceipt(null)}
        />

        <OfflineIndicator />
        <FestiveNewYearOverlay />
      </div>
    </ErrorBoundary>
  );
}
