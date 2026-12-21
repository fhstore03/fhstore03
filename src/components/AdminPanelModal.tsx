import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Database,
  FileUp,
  FolderTree,
  LogIn,
  LogOut,
  Megaphone,
  Package,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_STORE_CONFIG,
  PREVIEW_CAMPAIGNS,
  PREVIEW_CATEGORIES,
  PREVIEW_PRODUCTS,
  STUDIO_IMAGE_PRESETS,
} from '../data/defaultCatalog';
import { HTML_IMPORTED_CATALOG } from '../data/importedHtmlCatalog';
import { CatalogImportSection } from './CatalogImportSection';
import {
  auth,
  buildFirestoreErrorInfo,
  db,
  firebaseProjectInfo,
  googleProvider,
  OperationType,
  webDb,
} from '../firebase';
import {
  Campaign,
  CampaignScopeType,
  Category,
  clampNumber,
  clampString,
  OrderChannel,
  OrderReceiptData,
  OrderRecord,
  Product,
  sanitizeFirestoreId,
  sanitizeHexColor,
  StoreConfig,
} from '../types';
import { formatTRY } from '../utils/orderLinks';
import {
  buildReceiptNo,
  formatOrderStatusLabel,
  formatReceiptDate,
} from '../utils/receiptUtils';
import {
  applyStockTag,
  isOrderConfirmedStatus,
  isOrderStockDeducted,
  isOrderStockRestored,
  resolveOrderStockAdjustments,
  STOCK_DEDUCTED_TAG,
  STOCK_RESTORED_TAG,
  stripStockTags,
} from '../utils/stockUtils';

interface AdminPanelModalProps {
  isOpen: boolean;
  user: User | null;
  authReady: boolean;
  categories: Category[];
  products: Product[];
  campaigns: Campaign[];
  storeConfig: StoreConfig;
  hasLiveCategories: boolean;
  hasLiveProducts: boolean;
  hasLiveAndroidSettings: boolean;
  hasLiveWebConfig: boolean;
  onOpenReceipt: (receipt: OrderReceiptData) => void;
  onClose: () => void;
}

type AdminTab = 'products' | 'categories' | 'campaigns' | 'orders' | 'import' | 'settings';

const BOOTSTRAP_ADMIN_EMAIL = 'fhstore003@gmail.com';

const CATEGORY_ICON_OPTIONS = [
  { value: 'utensils', label: 'Mutfak & Bıçak' },
  { value: 'shirt', label: 'Giyim & Tekstil' },
  { value: 'gamepad', label: 'Oyuncak' },
  { value: 'sparkles', label: 'Züccaciye' },
  { value: 'shopping-bag', label: 'Aksesuar / Çanta' },
  { value: 'tag', label: 'Genel' },
];

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  user,
  authReady,
  categories,
  products,
  campaigns,
  storeConfig,
  hasLiveCategories,
  hasLiveProducts,
  hasLiveAndroidSettings,
  hasLiveWebConfig,
  onOpenReceipt,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Orders state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersError, setOrdersError] = useState<string>('');

  // Product form state (aligned with Android schema)
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pCategoryId, setPCategoryId] = useState(categories[0]?.id || 'cat_mutfak');
  const [pCategoryName, setPCategoryName] = useState(categories[0]?.name || 'Mutfak & Bıçak');
  const [pPrice, setPPrice] = useState('1490');
  const [pSalePrice, setPSalePrice] = useState('0');
  const [pStock, setPStock] = useState('10');
  const [pDescription, setPDescription] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pActive, setPActive] = useState(true);
  const [pFeatured, setPFeatured] = useState(true);
  const [pShopierUrl, setPShopierUrl] = useState('');
  const [pDolapUrl, setPDolapUrl] = useState('');
  const [pGardropsUrl, setPGardropsUrl] = useState('');

  // Admin live raw products (includes inactive items & excludes temporary campaign overlays)
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [hasLiveAdminProducts, setHasLiveAdminProducts] = useState(false);

  // Admin live categories (includes inactive categories too)
  const [adminCategories, setAdminCategories] = useState<Category[]>([]);
  const [hasLiveAdminCategories, setHasLiveAdminCategories] = useState(false);

  // Category form state
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catIconKey, setCatIconKey] = useState('shirt');
  const [catSortOrder, setCatSortOrder] = useState('1');
  const [catActive, setCatActive] = useState(true);

  // Campaign form state (aligned with Android schema)
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cDiscount, setCDiscount] = useState('15');
  const [cScopeType, setCScopeType] = useState<CampaignScopeType>('all');
  const [cTargetCategoryId, setCTargetCategoryId] = useState('');
  const [cTargetProductIdsText, setCTargetProductIdsText] = useState('');
  const [cBannerColorHex, setCBannerColorHex] = useState('#242E34');
  const [cActive, setCActive] = useState(true);

  // StoreConfig form state
  const [sName, setSName] = useState(storeConfig.storeName);
  const [sAnnouncement, setSAnnouncement] = useState(storeConfig.announcement);
  const [sTagline, setSTagline] = useState(storeConfig.tagline);
  const [sWhatsapp, setSWhatsapp] = useState(storeConfig.whatsappNumber);
  const [sShopier, setSShopier] = useState(storeConfig.shopierStoreUrl);
  const [sDolap, setSDolap] = useState(storeConfig.dolapStoreUrl);
  const [sGardrops, setSGardrops] = useState(storeConfig.gardropsStoreUrl);
  const [sAndroidAppUrl, setSAndroidAppUrl] = useState(storeConfig.androidAppUrl);
  const [sInstagram, setSInstagram] = useState(storeConfig.instagramHandle);
  const [sTiktok, setSTiktok] = useState(storeConfig.tiktokUrl);
  const [sFacebook, setSFacebook] = useState(storeConfig.facebookUrl);
  const [sYoutube, setSYoutube] = useState(storeConfig.youtubeUrl);
  const [sPinterest, setSPinterest] = useState(storeConfig.pinterestUrl);

  useEffect(() => {
    setSName(storeConfig.storeName);
    setSAnnouncement(storeConfig.announcement);
    setSTagline(storeConfig.tagline);
    setSWhatsapp(storeConfig.whatsappNumber);
    setSShopier(storeConfig.shopierStoreUrl);
    setSDolap(storeConfig.dolapStoreUrl);
    setSGardrops(storeConfig.gardropsStoreUrl);
    setSAndroidAppUrl(storeConfig.androidAppUrl);
    setSInstagram(storeConfig.instagramHandle);
    setSTiktok(storeConfig.tiktokUrl);
    setSFacebook(storeConfig.facebookUrl);
    setSYoutube(storeConfig.youtubeUrl);
    setSPinterest(storeConfig.pinterestUrl);
  }, [storeConfig]);

  useEffect(() => {
    let cancelled = false;
    async function verifyAdmin() {
      if (!authReady || !user) {
        setIsAdminUser(false);
        return;
      }
      if (user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
        setIsAdminUser(true);
        return;
      }
      setCheckingAdmin(true);
      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (!cancelled) {
          setIsAdminUser(adminDoc.exists() && user.emailVerified);
        }
      } catch {
        if (!cancelled) {
          setIsAdminUser(false);
        }
      } finally {
        if (!cancelled) {
          setCheckingAdmin(false);
        }
      }
    }
    void verifyAdmin();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!isOpen || !isAdminUser) return;
    const q = query(collection(db, 'categories'), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Category[] = snapshot.docs.map((d) => {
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
        list.sort((a, b) => a.sortOrder - b.sortOrder);
        setHasLiveAdminCategories(!snapshot.empty);
        setAdminCategories(list);
      },
      (error) => {
        const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'categories');
        console.error('Firestore Error: ', JSON.stringify(info));
      }
    );
    return unsub;
  }, [isOpen, isAdminUser]);

  useEffect(() => {
    if (!isOpen || !isAdminUser) return;
    const q = query(collection(db, 'products'), limit(250));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Product[] = snapshot.docs.map((d) => {
          const data = d.data();
          const rawPrice = Number(data.price ?? 0);
          const rawSalePrice = Number(data.salePrice ?? 0);
          const hasValidSale = rawSalePrice > 0 && rawSalePrice < rawPrice;
          const sellingPrice = hasValidSale ? rawSalePrice : rawPrice;
          const comparePrice = hasValidSale ? rawPrice : 0;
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
        });
        list.sort((a, b) => {
          const ta = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const tb = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
        setHasLiveAdminProducts(!snapshot.empty);
        setAdminProducts(list);
      },
      (error) => {
        const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'products');
        console.error('Firestore Error: ', JSON.stringify(info));
      }
    );
    return unsub;
  }, [isOpen, isAdminUser]);

  useEffect(() => {
    if (!isOpen || !isAdminUser || activeTab !== 'orders') return;
    setOrdersError('');
    const q = query(collection(db, 'orders'), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: OrderRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          const ch = String(data.channel || 'whatsapp');
          const channel: OrderChannel =
            ch === 'shopier' || ch === 'dolap' || ch === 'gardrops' ? ch : 'whatsapp';
          return {
            id: d.id,
            userId: String(data.userId || ''),
            userEmail: String(data.userEmail || ''),
            customerName: String(data.customerName || 'Misafir'),
            customerPhone: String(data.customerPhone || ''),
            customerNote: String(data.customerNote || ''),
            channel,
            primaryProductId: String(data.primaryProductId || ''),
            itemsSummary: String(data.itemsSummary || ''),
            itemCount: Number(data.itemCount ?? 1),
            totalAmount: Number(data.totalAmount ?? 0),
            discountApplied: Number(data.discountApplied ?? 0),
            status: String(data.status || 'pending'),
            adminNote: String(data.adminNote || ''),
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0;
          const tb = b.createdAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
        setOrders(list);
      },
      (error) => {
        const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'orders');
        console.error('Firestore Error: ', JSON.stringify(info));
        setOrdersError('Sipariş listesi okunamadı. Yönetici yetkisini kontrol edin.');
      }
    );
    return unsub;
  }, [isOpen, isAdminUser, activeTab]);

  if (!isOpen) return null;

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      notify('error', 'Google ile giriş tamamlanamadı. Açılır pencereye izin verip tekrar deneyin.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsAdminUser(false);
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPCategoryId(categories[0]?.id || 'cat_mutfak');
    setPCategoryName(categories[0]?.name || 'Mutfak & Bıçak');
    setPPrice('1490');
    setPSalePrice('0');
    setPStock('10');
    setPDescription('');
    setPImageUrl('');
    setPActive(true);
    setPFeatured(true);
    setPShopierUrl('');
    setPDolapUrl('');
    setPGardropsUrl('');
  };

  const startEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setPName(product.title);
    setPCategoryId(product.categoryId || categories.find((c) => c.name === product.category)?.id || '');
    setPCategoryName(product.category);
    if (product.compareAtPrice > product.price) {
      setPPrice(String(product.compareAtPrice));
      setPSalePrice(String(product.price));
    } else {
      setPPrice(String(product.price));
      setPSalePrice('0');
    }
    setPStock(String(product.stock ?? 10));
    setPDescription(product.description);
    setPImageUrl(product.imageUrl);
    setPActive(product.active);
    setPFeatured(product.featured);
    setPShopierUrl(product.shopierUrl);
    setPDolapUrl(product.dolapUrl);
    setPGardropsUrl(product.gardropsUrl);
    setActiveTab('products');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdminUser) return;
    const name = clampString(pName, 120);
    const categoryName = clampString(pCategoryName, 60);
    const categoryId = clampString(pCategoryId, 120) || sanitizeFirestoreId(categoryName.toLowerCase());
    if (!name || !categoryName) {
      notify('error', 'Ürün adı ve kategori zorunludur.');
      return;
    }

    setBusy(true);
    const price = clampNumber(Number(pPrice), 0, 10000000);
    const salePrice = clampNumber(Number(pSalePrice), 0, 10000000);
    const stock = Math.round(clampNumber(Number(pStock), 0, 100000));

    const payload = {
      name,
      description: clampString(pDescription, 1000),
      categoryId,
      categoryName,
      price,
      salePrice,
      stock,
      imageUrl: clampString(pImageUrl, 500),
      shopierUrl: clampString(pShopierUrl, 500),
      dolapUrl: clampString(pDolapUrl, 500),
      gardropsUrl: clampString(pGardropsUrl, 500),
      featured: pFeatured,
      active: pActive,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingProductId && productsLiveInDb) {
        await updateDoc(doc(db, 'products', editingProductId), payload);
        notify('success', 'Ürün Android ve Web vitrininde güncellendi.');
      } else {
        await addDoc(collection(db, 'products'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        notify('success', 'Yeni ürün Android veritabanına eklendi ve yayınlandı.');
      }
      resetProductForm();
    } catch (error) {
      const info = buildFirestoreErrorInfo(
        error,
        editingProductId ? OperationType.UPDATE : OperationType.CREATE,
        'products'
      );
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Ürün kaydedilemedi. Yetki ve alan biçimlerini kontrol edin.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!user || !isAdminUser || !productsLiveInDb) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'products', productId));
      if (editingProductId === productId) resetProductForm();
      notify('success', 'Ürün veritabanından kaldırıldı.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.DELETE, `products/${productId}`);
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Ürün silinemedi.');
    } finally {
      setBusy(false);
    }
  };

  const effectiveProducts = hasLiveAdminProducts ? adminProducts : products;
  const productsLiveInDb = hasLiveAdminProducts || hasLiveProducts;
  const effectiveCategories = hasLiveAdminCategories ? adminCategories : categories;
  const categoriesLiveInDb = hasLiveAdminCategories || hasLiveCategories;

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatIconKey('shirt');
    setCatSortOrder(String(effectiveCategories.length + 1));
    setCatActive(true);
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatIconKey(cat.iconKey || 'tag');
    setCatSortOrder(String(cat.sortOrder ?? 1));
    setCatActive(cat.active);
    setActiveTab('categories');
  };

  const materializePreviewCategories = async (
    transform: (list: Category[]) => Category[]
  ) => {
    const nextList = transform(PREVIEW_CATEGORIES);
    const batch = writeBatch(db);
    for (const item of nextList) {
      batch.set(doc(db, 'categories', sanitizeFirestoreId(item.id)), {
        name: item.name,
        iconKey: item.iconKey,
        sortOrder: item.sortOrder,
        active: item.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdminUser) return;
    const name = clampString(catName, 60);
    if (!name) {
      notify('error', 'Kategori adı zorunludur.');
      return;
    }
    const iconKey = clampString(catIconKey, 40) || 'tag';
    const sortOrder = Math.round(clampNumber(Number(catSortOrder), 0, 9999));

    setBusy(true);
    try {
      if (editingCategoryId && categoriesLiveInDb) {
        await updateDoc(doc(db, 'categories', editingCategoryId), {
          name,
          iconKey,
          sortOrder,
          active: catActive,
          updatedAt: serverTimestamp(),
        });
        notify('success', `"${name}" kategorisi güncellendi.`);
      } else if (editingCategoryId && !categoriesLiveInDb) {
        await materializePreviewCategories((list) =>
          list.map((c) =>
            c.id === editingCategoryId ? { ...c, name, iconKey, sortOrder, active: catActive } : c
          )
        );
        notify('success', `"${name}" kategorisi kaydedildi ve veritabanında yayınlandı.`);
      } else if (!categoriesLiveInDb) {
        const batch = writeBatch(db);
        for (const item of PREVIEW_CATEGORIES) {
          batch.set(doc(db, 'categories', sanitizeFirestoreId(item.id)), {
            name: item.name,
            iconKey: item.iconKey,
            sortOrder: item.sortOrder,
            active: item.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        const newRef = doc(collection(db, 'categories'));
        batch.set(newRef, {
          name,
          iconKey,
          sortOrder,
          active: catActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        notify('success', `"${name}" kategorisi veritabanına eklendi.`);
      } else {
        await addDoc(collection(db, 'categories'), {
          name,
          iconKey,
          sortOrder,
          active: catActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify('success', `"${name}" kategorisi eklendi.`);
      }
      if (name.toLocaleLowerCase('tr-TR').includes('giyim')) {
        try {
          localStorage.removeItem('fh_hide_default_giyim_v1');
          window.dispatchEvent(new Event('fh-categories-preference-changed'));
        } catch {
          // Ignore storage errors
        }
      }
      resetCategoryForm();
    } catch (error) {
      const info = buildFirestoreErrorInfo(
        error,
        editingCategoryId ? OperationType.UPDATE : OperationType.CREATE,
        'categories'
      );
      console.error('Firestore Error: ', JSON.stringify(info));
      notify(
        'error',
        `Kategori kaydedilemedi: ${error instanceof Error ? error.message : 'Yetki kontrolü gerekli.'}`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCategoryActive = async (cat: Category) => {
    if (!user || !isAdminUser) return;
    setBusy(true);
    try {
      if (categoriesLiveInDb) {
        await updateDoc(doc(db, 'categories', cat.id), {
          active: !cat.active,
          updatedAt: serverTimestamp(),
        });
      } else {
        await materializePreviewCategories((list) =>
          list.map((c) => (c.id === cat.id ? { ...c, active: !c.active } : c))
        );
      }
      notify('success', `"${cat.name}" durumu güncellendi.`);
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.UPDATE, `categories/${cat.id}`);
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Kategori durumu değiştirilemedi.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (!user || !isAdminUser) return;
    setBusy(true);
    try {
      if (categoriesLiveInDb) {
        await deleteDoc(doc(db, 'categories', category.id));
      } else {
        await materializePreviewCategories((list) =>
          list.filter((c) => c.id !== category.id)
        );
      }
      if (category.name.toLocaleLowerCase('tr-TR').includes('giyim')) {
        try {
          localStorage.setItem('fh_hide_default_giyim_v1', '1');
          localStorage.setItem('fh_seeded_giyim_v1', '1');
          window.dispatchEvent(new Event('fh-categories-preference-changed'));
        } catch {
          // Ignore storage errors
        }
      }
      if (editingCategoryId === category.id) {
        resetCategoryForm();
      }
      notify('success', `"${category.name}" kategorisi kaldırıldı.`);
    } catch (error) {
      const info = buildFirestoreErrorInfo(
        error,
        OperationType.DELETE,
        `categories/${category.id}`
      );
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Kategori silinemedi.');
    } finally {
      setBusy(false);
    }
  };

  const handleQuickAddGiyim = async () => {
    if (!user || !isAdminUser) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'categories', 'cat_giyim'), {
        name: 'Giyim & Aksesuar',
        iconKey: 'shirt',
        sortOrder: effectiveCategories.length + 1,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        localStorage.removeItem('fh_hide_default_giyim_v1');
        localStorage.setItem('fh_seeded_giyim_v1', '1');
        window.dispatchEvent(new Event('fh-categories-preference-changed'));
      } catch {
        // Ignore storage errors
      }
      notify('success', '"Giyim & Aksesuar" kategorisi veritabanına eklendi.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.CREATE, 'categories/cat_giyim');
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Kategori eklenemedi.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDemoCatalog = async () => {
    if (!user || !isAdminUser) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      if (!hasLiveCategories) {
        for (const cat of PREVIEW_CATEGORIES) {
          batch.set(doc(db, 'categories', sanitizeFirestoreId(cat.id)), {
            name: cat.name,
            iconKey: cat.iconKey,
            sortOrder: cat.sortOrder,
            active: cat.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      for (const item of PREVIEW_PRODUCTS) {
        const safeId = sanitizeFirestoreId(item.id.replace('preview_', 'fh_'));
        const listPrice = item.compareAtPrice > item.price ? item.compareAtPrice : item.price;
        const salePrice = item.compareAtPrice > item.price ? item.price : 0;
        batch.set(doc(db, 'products', safeId), {
          name: clampString(item.title, 120),
          description: clampString(item.description, 1000),
          categoryId: item.categoryId || 'cat_mutfak',
          categoryName: clampString(item.category, 60),
          price: listPrice,
          salePrice,
          stock: item.stock || 15,
          imageUrl: clampString(item.imageUrl, 500),
          shopierUrl: clampString(item.shopierUrl, 500),
          dolapUrl: clampString(item.dolapUrl, 500),
          gardropsUrl: clampString(item.gardropsUrl, 500),
          featured: item.featured,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      const camp = PREVIEW_CAMPAIGNS[0];
      batch.set(doc(db, 'campaigns', 'fh_sezon_firsat'), {
        title: clampString(camp.title, 120),
        subtitle: clampString(camp.subtitle, 240),
        discountPercent: clampNumber(camp.discountPercent, 0, 90),
        scopeType: camp.scopeType,
        targetCategoryId: camp.targetCategoryId,
        targetProductIds: camp.targetProductIds,
        bannerColorHex: camp.bannerColorHex,
        active: camp.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (!hasLiveAndroidSettings) {
        batch.set(doc(db, 'store_settings', 'main'), {
          storeName: DEFAULT_STORE_CONFIG.storeName,
          announcement: camp.title,
          whatsappNumber: DEFAULT_STORE_CONFIG.whatsappNumber,
          shopierStoreUrl: DEFAULT_STORE_CONFIG.shopierStoreUrl,
          dolapProfileUrl: DEFAULT_STORE_CONFIG.dolapStoreUrl,
          gardropsProfileUrl: DEFAULT_STORE_CONFIG.gardropsStoreUrl,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      notify('success', 'Örnek kategoriler, ürünler ve kampanya Android veritabanına aktarıldı.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.WRITE, 'products');
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Örnek katalog yüklenirken hata oluştu.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdminUser) return;
    const title = clampString(cTitle, 120);
    if (!title) {
      notify('error', 'Kampanya başlığı gereklidir.');
      return;
    }

    setBusy(true);
    const targetProductIds = cTargetProductIdsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await addDoc(collection(db, 'campaigns'), {
        title,
        subtitle: clampString(cSubtitle, 240),
        discountPercent: clampNumber(Number(cDiscount), 0, 90),
        scopeType: cScopeType,
        targetCategoryId: cScopeType === 'category' ? clampString(cTargetCategoryId, 120) : '',
        targetProductIds: cScopeType === 'products' ? targetProductIds : [],
        bannerColorHex: sanitizeHexColor(cBannerColorHex, '#242E34'),
        active: cActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCTitle('');
      setCSubtitle('');
      setCDiscount('15');
      setCScopeType('all');
      setCTargetCategoryId('');
      setCTargetProductIdsText('');
      setCBannerColorHex('#242E34');
      setCActive(true);
      notify('success', 'Kampanya oluşturuldu ve Android/Web vitrininde yayınlandı.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.CREATE, 'campaigns');
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Kampanya kaydedilemedi.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCampaign = async (campaign: Campaign) => {
    if (!user || !isAdminUser || campaign.ownerId === 'preview') return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'campaigns', campaign.id), {
        active: !campaign.active,
        updatedAt: serverTimestamp(),
      });
      notify('success', 'Kampanya durumu güncellendi.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(
        error,
        OperationType.UPDATE,
        `campaigns/${campaign.id}`
      );
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Kampanya güncellenemedi.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    if (!user || !isAdminUser) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'campaigns', campaignId));
      notify('success', 'Kampanya silindi.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.DELETE, `campaigns/${campaignId}`);
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Kampanya silinemedi.');
    } finally {
      setBusy(false);
    }
  };

  const applyOrderStockTransaction = async (
    order: OrderRecord,
    nextStatus: string,
    mode: 'auto' | 'deduct' | 'restore' = 'auto'
  ) => {
    if (!user || !isAdminUser) return;
    setBusy(true);
    try {
      const orderRef = doc(db, 'orders', order.id);
      const outcome = await runTransaction(db, async (tx) => {
        const orderSnap = await tx.get(orderRef);
        if (!orderSnap.exists()) {
          throw new Error('Sipariş kaydı bulunamadı.');
        }

        const freshData = orderSnap.data();
        const freshNote = String(freshData.adminNote || '');
        const alreadyDeducted = isOrderStockDeducted(freshNote);

        const freshOrder: Pick<OrderRecord, 'primaryProductId' | 'itemsSummary' | 'itemCount'> = {
          primaryProductId: String(freshData.primaryProductId || order.primaryProductId || ''),
          itemsSummary: String(freshData.itemsSummary || order.itemsSummary || ''),
          itemCount: Number(freshData.itemCount ?? order.itemCount ?? 1),
        };

        const shouldDeduct =
          mode === 'deduct'
            ? !alreadyDeducted
            : mode === 'auto'
              ? isOrderConfirmedStatus(nextStatus) && !alreadyDeducted
              : false;

        const shouldRestore =
          mode === 'restore'
            ? alreadyDeducted
            : mode === 'auto'
              ? nextStatus === 'cancelled' && alreadyDeducted
              : false;

        const updatedProducts: { title: string; nextStock: number; delta: number }[] = [];
        let missingCount = 0;

        if (shouldDeduct || shouldRestore) {
          const adjustments = resolveOrderStockAdjustments(freshOrder, effectiveProducts);
          if (adjustments.length > 0) {
            // Read all product documents before performing any writes (Firestore transaction requirement)
            const snapshots = await Promise.all(
              adjustments.map(async (adj) => ({
                adj,
                ref: doc(db, 'products', adj.productId),
                snap: await tx.get(doc(db, 'products', adj.productId)),
              }))
            );

            for (const { adj, ref, snap } of snapshots) {
              if (!snap.exists()) {
                missingCount += 1;
                continue;
              }
              const pData = snap.data();
              const currentStock = Number(pData.stock ?? 0);
              const safeCurrent = Number.isFinite(currentStock) ? Math.max(0, currentStock) : 0;
              const nextStock = shouldDeduct
                ? Math.max(0, safeCurrent - adj.quantity)
                : safeCurrent + adj.quantity;
              tx.update(ref, {
                stock: nextStock,
                updatedAt: serverTimestamp(),
              });
              updatedProducts.push({
                title: String(pData.name || pData.title || adj.productTitle),
                nextStock,
                delta: shouldDeduct ? -adj.quantity : adj.quantity,
              });
            }
          }
        }

        let nextNote = freshNote;
        if (shouldDeduct && updatedProducts.length > 0) {
          nextNote = applyStockTag(freshNote, STOCK_DEDUCTED_TAG);
        } else if (shouldRestore && updatedProducts.length > 0) {
          nextNote = applyStockTag(freshNote, STOCK_RESTORED_TAG);
        }

        tx.update(orderRef, {
          status: nextStatus,
          adminNote: nextNote,
          updatedAt: serverTimestamp(),
        });

        return {
          shouldDeduct,
          shouldRestore,
          updatedProducts,
          missingCount,
        };
      });

      if (outcome.shouldDeduct && outcome.updatedProducts.length > 0) {
        const preview = outcome.updatedProducts
          .map((item) => `${item.title} (Kalan stok: ${item.nextStock})`)
          .join(', ');
        notify('success', `Satış onaylandı ve stok düşüldü: ${preview}`);
      } else if (outcome.shouldRestore && outcome.updatedProducts.length > 0) {
        const preview = outcome.updatedProducts
          .map((item) => `${item.title} (Güncel stok: ${item.nextStock})`)
          .join(', ');
        notify('success', `Sipariş iptal edildi ve stok iade edildi: ${preview}`);
      } else if (
        (outcome.shouldDeduct || outcome.shouldRestore) &&
        outcome.updatedProducts.length === 0
      ) {
        notify(
          'error',
          'Sipariş durumu güncellendi ancak eşleşen canlı ürün bulunamadığı için stok otomatik değişmedi. Ürünler sekmesinden kontrol edin.'
        );
      } else {
        notify('success', 'Sipariş durumu güncellendi.');
      }
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.UPDATE, `orders/${order.id}`);
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Sipariş veya stok güncellenemedi. Yetki ve ürün bilgilerini kontrol edin.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateOrderStatus = async (order: OrderRecord, status: string) => {
    await applyOrderStockTransaction(order, status, 'auto');
  };

  const handleManualStockAction = async (
    order: OrderRecord,
    action: 'deduct' | 'restore'
  ) => {
    const nextStatus = action === 'restore' ? 'cancelled' : order.status;
    await applyOrderStockTransaction(order, nextStatus, action);
  };

  const handleSaveStoreConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdminUser) return;
    const storeName = clampString(sName, 80);
    if (!storeName) {
      notify('error', 'Mağaza adı boş bırakılamaz.');
      return;
    }

    setBusy(true);

    // Exact Android store_settings/main payload
    const androidPayload = {
      storeName,
      announcement: clampString(sAnnouncement, 240),
      whatsappNumber: clampString(sWhatsapp, 30),
      shopierStoreUrl: clampString(sShopier, 500),
      dolapProfileUrl: clampString(sDolap, 500),
      gardropsProfileUrl: clampString(sGardrops, 500),
      updatedAt: serverTimestamp(),
    };

    // Web-specific social & APK link payload
    const webPayload = {
      storeName,
      tagline: clampString(sTagline, 160),
      whatsappNumber: clampString(sWhatsapp, 30),
      shopierStoreUrl: clampString(sShopier, 500),
      dolapStoreUrl: clampString(sDolap, 500),
      gardropsStoreUrl: clampString(sGardrops, 500),
      androidAppUrl: clampString(sAndroidAppUrl, 500),
      instagramHandle: clampString(sInstagram, 80),
      tiktokUrl: clampString(sTiktok, 500),
      facebookUrl: clampString(sFacebook, 500),
      youtubeUrl: clampString(sYoutube, 500),
      pinterestUrl: clampString(sPinterest, 500),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    };

    try {
      const androidRef = doc(db, 'store_settings', 'main');
      if (hasLiveAndroidSettings) {
        await updateDoc(androidRef, androidPayload);
      } else {
        await setDoc(androidRef, androidPayload);
      }

      const webRef = doc(webDb, 'storeConfig', 'main');
      if (hasLiveWebConfig) {
        await updateDoc(webRef, webPayload);
      } else {
        await setDoc(webRef, webPayload);
      }

      notify('success', 'Mağaza ayarları, sipariş kanalları ve sosyal bağlantılar kaydedildi.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.WRITE, 'store_settings/main');
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Mağaza ayarları kaydedilemedi.');
    } finally {
      setBusy(false);
    }
  };

  const copyValue = (key: string, val: string) => {
    void navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#E4DFD5] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ECEAE4] px-6 py-4">
          <div>
            <h2 id="admin-modal-title" className="font-display text-xl font-medium text-[#111315]">
              Mağaza Yönetim Paneli
            </h2>
            <p className="text-xs text-[#5C5E62]">
              Android veritabanı ({firebaseProjectInfo.firestoreDatabaseId}) ile canlı eşzamanlı çalışır.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] px-3 py-1.5 text-xs font-medium text-[#111315] hover:bg-[#F1EFEA]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Çıkış Yap</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5C5E62] hover:bg-[#F1EFEA] hover:text-[#111315]"
              aria-label="Yönetim panelini kapat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`border-b px-6 py-2.5 text-xs font-medium ${
              statusMessage.type === 'success'
                ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {!user ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Database className="h-10 w-10 text-[#242E34]" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl font-medium text-[#111315]">
              Yönetici Oturumu Açın
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#5C5E62]">
              Android mağaza veritabanındaki ürünleri, kategorileri, kampanyaları ve siparişleri yönetmek için yetkili Google hesabınızla ({BOOTSTRAP_ADMIN_EMAIL}) giriş yapın.
            </p>
            <button
              type="button"
              onClick={handleLogin}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#242E34] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Google ile Giriş Yap</span>
            </button>
          </div>
        ) : checkingAdmin ? (
          <div className="px-6 py-16 text-center text-sm text-[#5C5E62]">
            Yönetici yetkisi doğrulanıyor...
          </div>
        ) : !isAdminUser ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <h3 className="font-display text-xl font-medium text-[#111315]">
              Yetkili Yönetici Hesabı Gerekli
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#5C5E62]">
              Şu anda <strong>{user.email}</strong> ile giriş yaptınız. Veritabanı yazma yetkisi yalnızca mağaza yöneticisi ({BOOTSTRAP_ADMIN_EMAIL}) için açıktır.
            </p>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[#ECEAE4] bg-[#F8F6F1] px-6 py-2.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'products'
                    ? 'bg-[#242E34] text-white'
                    : 'text-[#4A4C50] hover:bg-white'
                }`}
              >
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ürünler ({effectiveProducts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'categories'
                    ? 'bg-[#242E34] text-white'
                    : 'text-[#4A4C50] hover:bg-white'
                }`}
              >
                <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kategoriler ({categories.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('campaigns')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'campaigns'
                    ? 'bg-[#242E34] text-white'
                    : 'text-[#4A4C50] hover:bg-white'
                }`}
              >
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kampanyalar ({campaigns.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'orders'
                    ? 'bg-[#242E34] text-white'
                    : 'text-[#4A4C50] hover:bg-white'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Siparişler</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('import')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'import'
                    ? 'bg-[#242E34] text-white'
                    : 'text-[#4A4C50] hover:bg-white'
                }`}
              >
                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Katalog Aktar ({HTML_IMPORTED_CATALOG.products.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'settings'
                    ? 'bg-[#242E34] text-white'
                    : 'text-[#4A4C50] hover:bg-white'
                }`}
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mağaza Ayarları &amp; Kanallar</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'products' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleSaveProduct} className="space-y-4 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#111315]">
                        {editingProductId ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
                      </h3>
                      {editingProductId && (
                        <button
                          type="button"
                          onClick={resetProductForm}
                          className="text-xs font-medium text-[#242E34] hover:underline"
                        >
                          Yeni Ekle Moduna Geç
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">Ürün Adı</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        placeholder="Örn. Paslanmaz Çelik Şef Bıçağı"
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Kategori</label>
                        {effectiveCategories.length > 0 ? (
                          <select
                            value={pCategoryId}
                            onChange={(e) => {
                              const selected = effectiveCategories.find(
                                (c) => c.id === e.target.value
                              );
                              setPCategoryId(e.target.value);
                              if (selected) setPCategoryName(selected.name);
                            }}
                            className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                          >
                            {!effectiveCategories.some((c) => c.id === pCategoryId) &&
                              pCategoryName && (
                                <option value={pCategoryId}>{pCategoryName}</option>
                              )}
                            {effectiveCategories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            required
                            maxLength={60}
                            value={pCategoryName}
                            onChange={(e) => setPCategoryName(e.target.value)}
                            placeholder="Mutfak & Bıçak"
                            className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                          />
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Stok Adedi</label>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          required
                          value={pStock}
                          onChange={(e) => setPStock(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm tabular-nums focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Liste Fiyatı (TL)</label>
                        <input
                          type="number"
                          min={0}
                          max={10000000}
                          required
                          value={pPrice}
                          onChange={(e) => setPPrice(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm tabular-nums focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">
                          İndirimli Satış Fiyatı (0 = Yok)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={10000000}
                          value={pSalePrice}
                          onChange={(e) => setPSalePrice(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm tabular-nums focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">
                        Ürün Görsel URL veya Hazır Stüdyo Seçimi
                      </label>
                      <input
                        type="text"
                        maxLength={500}
                        value={pImageUrl}
                        onChange={(e) => setPImageUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {STUDIO_IMAGE_PRESETS.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setPImageUrl(preset.url)}
                            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                              pImageUrl === preset.url
                                ? 'border-[#242E34] bg-[#FBF4EF] text-[#242E34]'
                                : 'border-[#E4DFD5] bg-[#F8F6F1] text-[#4A4C50] hover:bg-[#EFECE6]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">Açıklama</label>
                      <textarea
                        rows={2}
                        maxLength={1000}
                        value={pDescription}
                        onChange={(e) => setPDescription(e.target.value)}
                        placeholder="Malzeme, ölçü ve teslimat bilgisi..."
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        type="text"
                        maxLength={500}
                        value={pShopierUrl}
                        onChange={(e) => setPShopierUrl(e.target.value)}
                        placeholder="Shopier / Mağaza URL"
                        className="rounded-lg border border-[#DCD6C8] px-2.5 py-2 text-xs focus:border-[#242E34] focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={500}
                        value={pDolapUrl}
                        onChange={(e) => setPDolapUrl(e.target.value)}
                        placeholder="Dolap URL"
                        className="rounded-lg border border-[#DCD6C8] px-2.5 py-2 text-xs focus:border-[#242E34] focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={500}
                        value={pGardropsUrl}
                        onChange={(e) => setPGardropsUrl(e.target.value)}
                        placeholder="Gardrops URL"
                        className="rounded-lg border border-[#DCD6C8] px-2.5 py-2 text-xs focus:border-[#242E34] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-6 pt-1">
                      <label className="flex items-center gap-2 text-xs font-medium text-[#111315]">
                        <input
                          type="checkbox"
                          checked={pActive}
                          onChange={(e) => setPActive(e.target.checked)}
                          className="h-4 w-4 accent-[#242E34]"
                        />
                        <span>Aktif (Yayında)</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-medium text-[#111315]">
                        <input
                          type="checkbox"
                          checked={pFeatured}
                          onChange={(e) => setPFeatured(e.target.checked)}
                          className="h-4 w-4 accent-[#242E34]"
                        />
                        <span>Öne Çıkanlar</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#242E34] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227] disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{editingProductId ? 'Değişiklikleri Kaydet' : 'Ürünü Yayınla'}</span>
                    </button>
                  </form>

                  <div className="space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-[#111315]">
                        {productsLiveInDb
                          ? 'Android & Web Ortak Veritabanı Ürünleri'
                          : 'Önizleme Kataloğu (Veritabanında Henüz Ürün Yok)'}
                      </h3>
                      {!productsLiveInDb && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleSeedDemoCatalog}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#242E34] bg-[#FBF4EF] px-3.5 py-1.5 text-xs font-semibold text-[#242E34] hover:bg-[#F5E7DC]"
                        >
                          <Database className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Örnek Kataloğu Veritabanına Aktar</span>
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-[#ECEAE4] rounded-xl border border-[#E4DFD5]">
                      {effectiveProducts.map((product) => (
                        <div key={product.id} className="flex items-center justify-between gap-4 p-3.5">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#111315]">
                              {product.title}
                              {!product.active && (
                                <span className="ml-2 text-[11px] font-medium text-[#991B1B]">
                                  · Pasif
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs text-[#5C5E62] tabular-nums">
                              {product.category} · {formatTRY(product.price)}
                              {product.compareAtPrice > product.price && (
                                <span className="ml-1.5 line-through text-[#8D9297]">
                                  {formatTRY(product.compareAtPrice)}
                                </span>
                              )}{' '}
                              · Stok: {product.stock}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditProduct(product)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCD6C8] text-[#111315] hover:bg-[#F1EFEA]"
                              aria-label={`${product.title} düzenle`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {productsLiveInDb && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteProduct(product.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]"
                                aria-label={`${product.title} sil`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'categories' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleSaveCategory} className="space-y-4 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#111315]">
                        {editingCategoryId ? 'Kategoriyi Düzenle' : 'Yeni Kategori Ekle'}
                      </h3>
                      {editingCategoryId && (
                        <button
                          type="button"
                          onClick={resetCategoryForm}
                          className="text-xs font-medium text-[#242E34] hover:underline"
                        >
                          Yeni Ekle Moduna Geç
                        </button>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">Kategori Adı</label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        placeholder="Örn. Giyim & Aksesuar"
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Simge Tuşu</label>
                        <select
                          value={catIconKey}
                          onChange={(e) => setCatIconKey(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        >
                          {!CATEGORY_ICON_OPTIONS.some((o) => o.value === catIconKey) &&
                            catIconKey && <option value={catIconKey}>{catIconKey}</option>}
                          {CATEGORY_ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label} ({opt.value})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Sıralama Sırası</label>
                        <input
                          type="number"
                          min={0}
                          max={9999}
                          value={catSortOrder}
                          onChange={(e) => setCatSortOrder(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm tabular-nums focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-[#111315]">
                      <input
                        type="checkbox"
                        checked={catActive}
                        onChange={(e) => setCatActive(e.target.checked)}
                        className="h-4 w-4 accent-[#242E34]"
                      />
                      <span>Aktif (Vitrinde Görünsün)</span>
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#242E34] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1A2227] disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {editingCategoryId ? 'Kategori Değişikliğini Kaydet' : 'Kategoriyi Ekle'}
                      </span>
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#111315]">
                        Kategoriler ({categoriesLiveInDb ? 'Canlı Veritabanı' : 'Başlangıç Listesi'})
                      </h3>
                      {categoriesLiveInDb &&
                        !effectiveCategories.some((c) =>
                          c.name.toLocaleLowerCase('tr-TR').includes('giyim')
                        ) && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={handleQuickAddGiyim}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#242E34] bg-[#FBF4EF] px-3 py-1.5 text-xs font-semibold text-[#242E34] hover:bg-[#F5E7DC]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Giyim &amp; Aksesuar Ekle</span>
                          </button>
                        )}
                    </div>
                    <div className="divide-y divide-[#ECEAE4] rounded-xl border border-[#E4DFD5]">
                      {effectiveCategories.map((cat) => (
                        <div key={cat.id} className="flex items-center justify-between gap-4 p-3.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-[#111315]">{cat.name}</p>
                              <span
                                className={`text-[11px] font-medium ${
                                  cat.active ? 'text-[#166534]' : 'text-[#991B1B]'
                                }`}
                              >
                                {cat.active ? '· Aktif' : '· Pasif'}
                              </span>
                            </div>
                            <p className="text-xs text-[#5C5E62]">
                              Sıra: {cat.sortOrder} · Simge: {cat.iconKey}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleCategoryActive(cat)}
                              className="rounded-lg border border-[#DCD6C8] px-2.5 py-1.5 text-[11px] font-medium text-[#111315] hover:bg-[#F1EFEA]"
                            >
                              {cat.active ? 'Pasife Al' : 'Aktifleştir'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => startEditCategory(cat)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCD6C8] text-[#111315] hover:bg-[#F1EFEA]"
                              aria-label={`${cat.name} düzenle`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteCategory(cat)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]"
                              aria-label={`${cat.name} sil`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'campaigns' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleSaveCampaign} className="space-y-4 lg:col-span-5">
                    <h3 className="text-sm font-semibold text-[#111315]">Yeni Kampanya Duyurusu</h3>
                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">Kampanya Başlığı</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={cTitle}
                        onChange={(e) => setCTitle(e.target.value)}
                        placeholder="Örn. Hafta Sonu Mutfak Ürünlerinde %20 İndirim"
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">Alt Açıklama</label>
                      <input
                        type="text"
                        maxLength={240}
                        value={cSubtitle}
                        onChange={(e) => setCSubtitle(e.target.value)}
                        placeholder="WhatsApp ve Shopier üzerinden geçerlidir"
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">İndirim (%)</label>
                        <input
                          type="number"
                          min={0}
                          max={90}
                          value={cDiscount}
                          onChange={(e) => setCDiscount(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm tabular-nums focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Kapsam Türü</label>
                        <select
                          value={cScopeType}
                          onChange={(e) => setCScopeType(e.target.value as CampaignScopeType)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        >
                          <option value="all">Tüm Ürünler (all)</option>
                          <option value="category">Kategori (category)</option>
                          <option value="products">Seçili Ürünler (products)</option>
                        </select>
                      </div>
                    </div>

                    {cScopeType === 'category' && (
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">
                          Hedef Kategori
                        </label>
                        <select
                          value={cTargetCategoryId}
                          onChange={(e) => setCTargetCategoryId(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        >
                          <option value="">Kategori seçin...</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {cScopeType === 'products' && (
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">
                          Hedef Ürün ID’leri (virgülle ayrılmış)
                        </label>
                        <input
                          type="text"
                          value={cTargetProductIdsText}
                          onChange={(e) => setCTargetProductIdsText(e.target.value)}
                          placeholder="urun_1, urun_2"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">
                        Banner Rengi (Hex Kod)
                      </label>
                      <input
                        type="text"
                        maxLength={7}
                        value={cBannerColorHex}
                        onChange={(e) => setCBannerColorHex(e.target.value)}
                        placeholder="#242E34"
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 font-mono text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs font-medium text-[#111315]">
                      <input
                        type="checkbox"
                        checked={cActive}
                        onChange={(e) => setCActive(e.target.checked)}
                        className="h-4 w-4 accent-[#242E34]"
                      />
                      <span>Hemen Yayına Al (Aktif)</span>
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#242E34] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1A2227]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Kampanyayı Yayınla</span>
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-7">
                    <h3 className="text-sm font-semibold text-[#111315]">Mevcut Kampanyalar</h3>
                    <div className="divide-y divide-[#ECEAE4] rounded-xl border border-[#E4DFD5]">
                      {campaigns.map((camp) => (
                        <div key={camp.id} className="flex items-center justify-between gap-4 p-4">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#111315]">{camp.title}</p>
                            <p className="mt-0.5 text-xs text-[#5C5E62]">
                              %{camp.discountPercent} · Kapsam: {camp.scopeType} ·{' '}
                              {camp.active ? 'Yayında' : 'Pasif'}
                            </p>
                          </div>
                          {camp.ownerId !== 'preview' && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleCampaign(camp)}
                                className="rounded-lg border border-[#DCD6C8] px-3 py-1.5 text-xs font-medium text-[#111315] hover:bg-[#F1EFEA]"
                              >
                                {camp.active ? 'Duraklat' : 'Aktifleştir'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteCampaign(camp.id)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]"
                                aria-label={`${camp.title} sil`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111315]">
                        Sipariş Kayıtları ({orders.length})
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#5C5E62]">
                        Siparişi onayladığınızda (Hazırlanıyor, Kargoda veya Tamamlandı) ürün stoğu otomatik düşülür; iptal edildiğinde geri eklenir.
                      </p>
                    </div>
                  </div>
                  {ordersError ? (
                    <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
                      {ordersError}
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] p-8 text-center text-sm text-[#5C5E62]">
                      Henüz veritabanına kayıtlı sipariş bulunmuyor.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#ECEAE4] rounded-xl border border-[#E4DFD5]">
                      {orders.map((ord) => {
                        const stockDeducted = isOrderStockDeducted(ord.adminNote);
                        const stockRestored = isOrderStockRestored(ord.adminNote);
                        const isConfirmed = isOrderConfirmedStatus(ord.status);
                        const cleanAdminNote = stripStockTags(ord.adminNote);
                        return (
                          <div
                            key={ord.id}
                            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-[#111315]">
                                  {ord.customerName}
                                </span>
                                <span className="text-[#5C5E62]">· {ord.channel}</span>
                                <span className="font-semibold text-[#242E34] tabular-nums">
                                  · {formatTRY(ord.totalAmount)} ({ord.itemCount} adet)
                                </span>
                                {stockDeducted ? (
                                  <span className="font-medium text-[#166534]">· Stok düşüldü</span>
                                ) : stockRestored ? (
                                  <span className="font-medium text-[#5C5E62]">
                                    · Stok iade edildi
                                  </span>
                                ) : isConfirmed ? (
                                  <span className="font-medium text-[#B45309]">
                                    · Stok henüz düşülmedi
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-xs text-[#4A4C50]">{ord.itemsSummary}</p>
                              {(ord.customerPhone || ord.customerNote) && (
                                <p className="text-[11px] text-[#5C5E62]">
                                  {ord.customerPhone}{' '}
                                  {ord.customerNote ? `· ${ord.customerNote}` : ''}
                                </p>
                              )}
                              {cleanAdminNote && (
                                <p className="text-[11px] text-[#8C8980]">{cleanAdminNote}</p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {ord.status === 'pending' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleUpdateOrderStatus(ord, 'completed')}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#166534] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-60"
                                  title="Satışı onayla ve stoğu otomatik düş"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Satışı Onayla</span>
                                </button>
                              )}
                              {isConfirmed && !stockDeducted && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleManualStockAction(ord, 'deduct')}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#F59E0B] bg-[#FFFBEB] px-2.5 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] disabled:opacity-60"
                                  title="Bu onaylı siparişin adedini ürün stoğundan düş"
                                >
                                  <span>Stoktan Düş</span>
                                </button>
                              )}
                              {stockDeducted && ord.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleManualStockAction(ord, 'restore')}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5C5E62] hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-60"
                                  title="Siparişi iptal et ve stoğu geri ekle"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>İptal &amp; İade</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const unitApprox =
                                    ord.itemCount > 0
                                      ? Math.round(ord.totalAmount / ord.itemCount)
                                      : ord.totalAmount;
                                  onOpenReceipt({
                                    receiptNo: buildReceiptNo(ord.id),
                                    createdAtText: formatReceiptDate(
                                      ord.createdAt?.toDate?.() ?? new Date()
                                    ),
                                    channel: ord.channel,
                                    statusText: formatOrderStatusLabel(ord.status),
                                    customerName: ord.customerName,
                                    customerPhone: ord.customerPhone,
                                    customerNote: ord.customerNote,
                                    items: [
                                      {
                                        title: ord.itemsSummary || 'Mağaza Siparişi',
                                        quantity: ord.itemCount || 1,
                                        unitPrice: unitApprox,
                                        lineTotal: ord.totalAmount,
                                      },
                                    ],
                                    subtotal: ord.totalAmount + (ord.discountApplied || 0),
                                    discountApplied: ord.discountApplied || 0,
                                    totalAmount: ord.totalAmount,
                                  });
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242E34] hover:bg-[#F8F6F1]"
                                title="Sipariş fişi / belge oluştur"
                              >
                                <Receipt className="h-3.5 w-3.5 text-[#A8623B]" aria-hidden="true" />
                                <span>Fiş / Belge</span>
                              </button>
                              <select
                                value={ord.status}
                                disabled={busy}
                                onChange={(e) => handleUpdateOrderStatus(ord, e.target.value)}
                                className="rounded-lg border border-[#DCD6C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111315]"
                              >
                                <option value="pending">Beklemede</option>
                                <option value="preparing">Hazırlanıyor</option>
                                <option value="shipped">Kargoda</option>
                                <option value="completed">Tamamlandı</option>
                                <option value="cancelled">İptal</option>
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'import' && user && (
                <CatalogImportSection
                  existingCategories={effectiveCategories}
                  storeConfig={storeConfig}
                  hasLiveAndroidSettings={hasLiveAndroidSettings}
                  hasLiveWebConfig={hasLiveWebConfig}
                  userId={user.uid}
                  busy={busy}
                  setBusy={setBusy}
                  notify={notify}
                />
              )}

              {activeTab === 'settings' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleSaveStoreConfig} className="space-y-4 lg:col-span-7">
                    <h3 className="text-sm font-semibold text-[#111315]">
                      Mağaza Bilgileri ve Sipariş Kanalları
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Mağaza Adı</label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={sName}
                          onChange={(e) => setSName(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">
                          WhatsApp Sipariş Numarası
                        </label>
                        <input
                          type="text"
                          maxLength={30}
                          value={sWhatsapp}
                          onChange={(e) => setSWhatsapp(e.target.value)}
                          placeholder="905551234567"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm tabular-nums focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">
                        Mağaza Duyurusu (Android store_settings.announcement)
                      </label>
                      <input
                        type="text"
                        maxLength={240}
                        value={sAnnouncement}
                        onChange={(e) => setSAnnouncement(e.target.value)}
                        placeholder="Örn. Tüm siparişlerde aynı gün kargo!"
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A4C50]">Vitrin Sloganı</label>
                      <input
                        type="text"
                        maxLength={160}
                        value={sTagline}
                        onChange={(e) => setSTagline(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Shopier Mağaza Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sShopier}
                          onChange={(e) => setSShopier(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Dolap Profil Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sDolap}
                          onChange={(e) => setSDolap(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Gardrops Profil Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sGardrops}
                          onChange={(e) => setSGardrops(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Instagram Kullanıcı Adı / Linki</label>
                        <input
                          type="text"
                          maxLength={80}
                          value={sInstagram}
                          onChange={(e) => setSInstagram(e.target.value)}
                          placeholder="@fhstore"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">TikTok Profil Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sTiktok}
                          onChange={(e) => setSTiktok(e.target.value)}
                          placeholder="https://www.tiktok.com/@fhstore"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Facebook Sayfa Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sFacebook}
                          onChange={(e) => setSFacebook(e.target.value)}
                          placeholder="https://www.facebook.com/fhstore"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">YouTube Kanal Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sYoutube}
                          onChange={(e) => setSYoutube(e.target.value)}
                          placeholder="https://www.youtube.com/@fhstore"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4C50]">Pinterest Profil Linki</label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sPinterest}
                          onChange={(e) => setSPinterest(e.target.value)}
                          placeholder="https://www.pinterest.com/fhstore"
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-[#4A4C50]">
                          Android Uygulama İndirme Linki (Google Play veya APK)
                        </label>
                        <input
                          type="text"
                          maxLength={500}
                          value={sAndroidAppUrl}
                          onChange={(e) => setSAndroidAppUrl(e.target.value)}
                          placeholder="https://play.google.com/store/apps/..."
                          className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-sm focus:border-[#242E34] focus:outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] rounded-lg bg-[#242E34] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1A2227]"
                    >
                      Mağaza Ayarlarını Kaydet
                    </button>
                  </form>

                  <div className="space-y-4 rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] p-5 lg:col-span-5">
                    <h3 className="text-sm font-semibold text-[#111315]">
                      Bağlı Android Firebase Veritabanı
                    </h3>
                    <p className="text-xs leading-relaxed text-[#4A4C50]">
                      Bu Web mağazası doğrudan Android uygulamanızın Firestore veritabanına bağlanmıştır. Android uygulamanızda yaptığınız tüm ürün, kategori, kampanya ve mağaza ayarı değişiklikleri burada anında görüntülenir.
                    </p>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#A8623B]/35 bg-[#FBF4EF] px-3 py-2">
                        <div className="min-w-0">
                          <span className="block text-[11px] font-semibold text-[#8C4D2B]">
                            Müşteri Vitrin Linki (Web Adresi)
                          </span>
                          <span className="block truncate font-mono font-medium text-[#242E34]">
                            {typeof window !== 'undefined' ? window.location.origin : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue(
                              'siteurl',
                              typeof window !== 'undefined' ? window.location.origin : ''
                            )
                          }
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#8C4D2B] hover:bg-[#F5E7DC]"
                          aria-label="Site linkini kopyala"
                        >
                          {copiedKey === 'siteurl' ? (
                            <Check className="h-3.5 w-3.5 text-[#242E34]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2">
                        <div className="min-w-0">
                          <span className="block text-[11px] text-[#5C5E62]">Firebase Project ID</span>
                          <span className="block truncate font-mono font-medium text-[#111315]">
                            {firebaseProjectInfo.projectId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue('pid', firebaseProjectInfo.projectId)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#5C5E62] hover:bg-[#F1EFEA]"
                          aria-label="Project ID kopyala"
                        >
                          {copiedKey === 'pid' ? (
                            <Check className="h-3.5 w-3.5 text-[#242E34]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2">
                        <div className="min-w-0">
                          <span className="block text-[11px] text-[#5C5E62]">
                            Android Firestore Database ID
                          </span>
                          <span className="block truncate font-mono font-medium text-[#111315]">
                            {firebaseProjectInfo.firestoreDatabaseId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue('dbid', firebaseProjectInfo.firestoreDatabaseId)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#5C5E62] hover:bg-[#F1EFEA]"
                          aria-label="Database ID kopyala"
                        >
                          {copiedKey === 'dbid' ? (
                            <Check className="h-3.5 w-3.5 text-[#242E34]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="rounded-lg border border-[#E4DFD5] bg-white p-3">
                        <span className="block text-[11px] font-semibold text-[#111315]">
                          Eşzamanlı Koleksiyonlar
                        </span>
                        <ul className="mt-1.5 space-y-0.5 font-mono text-[11px] text-[#5C5E62]">
                          <li>categories · products · campaigns</li>
                          <li>orders · store_settings/main</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
