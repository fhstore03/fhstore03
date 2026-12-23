import React, { useMemo, useRef, useState } from 'react';
import {
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Check,
  Database,
  FileUp,
  Image as ImageIcon,
  Link2,
  Search,
  Tag,
} from 'lucide-react';
import {
  HTML_IMPORTED_CATALOG,
  ImportedCatalogBundle,
  ImportedCatalogProduct,
} from '../data/importedHtmlCatalog';
import {
  buildFirestoreErrorInfo,
  db,
  OperationType,
  webDb,
} from '../firebase';
import {
  Category,
  clampNumber,
  clampString,
  Product,
  sanitizeFirestoreId,
  StoreConfig,
} from '../types';
import { formatTRY } from '../utils/orderLinks';

interface CatalogImportSectionProps {
  existingProducts: Product[];
  existingCategories: Category[];
  storeConfig: StoreConfig;
  hasLiveAndroidSettings: boolean;
  hasLiveWebConfig: boolean;
  userId: string;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  notify: (type: 'success' | 'error', text: string) => void;
}

const CATEGORY_MAP_BY_SOURCE: Record<string, { id: string; name: string; iconKey: string }> = {
  'BIÇAKLAR': { id: 'cat_bicak', name: 'Bıçaklar', iconKey: 'utensils' },
  'MUTFAK ÜRÜNLERİ': { id: 'cat_mutfak', name: 'Mutfak & Bıçak', iconKey: 'utensils' },
  'GENEL ÜRÜNLER': { id: 'cat_genel', name: 'Genel Ürünler', iconKey: 'tag' },
  'OYUNCAK': { id: 'cat_oyuncak', name: 'Oyuncak', iconKey: 'gamepad' },
  'TEKSTİL': { id: 'cat_tekstil', name: 'Ev Tekstili', iconKey: 'shirt' },
  'ZÜCCACİYE': { id: 'cat_zuccaciye', name: 'Züccaciye', iconKey: 'sparkles' },
  'GİYİM': { id: 'cat_giyim', name: 'Giyim & Aksesuar', iconKey: 'shirt' },
  'AKSESUAR': { id: 'cat_giyim', name: 'Giyim & Aksesuar', iconKey: 'shirt' },
};

function extractVariantsFromDesc(desc: string): string[] {
  if (!desc) return [];
  const match = desc.match(/Renk\s*seçenekleri?\s*:\s*([^\n]+)/i);
  if (!match) return [];
  return match[1]
    .split(/[,;/]+/)
    .map((s) => s.replace(/\.$/, '').trim())
    .filter((s) => s.length > 0 && s.length <= 32)
    .slice(0, 12);
}

function normalizeInstagramHandle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('@')) return trimmed;
  const match = trimmed.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (match) return `@${match[1]}`;
  return trimmed;
}

function parseCustomHtmlCatalog(htmlText: string): ImportedCatalogBundle | null {
  const dataMatch = htmlText.match(/<script[^>]*id=["']data["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!dataMatch) return null;
  const raw = JSON.parse(dataMatch[1]) as {
    name?: string;
    wa?: string;
    social?: { ig?: string; fb?: string; tt?: string; pt?: string; web?: string };
    items?: Array<{
      id?: string;
      name?: string;
      cat?: string;
      price?: number;
      sale?: number;
      off?: boolean;
      desc?: string;
      img?: string;
      imgs?: string[];
    }>;
  };
  if (!Array.isArray(raw.items)) return null;

  const skipIds = new Set(['a1', 'a2', 'a3', 'a4']);
  const seenCats = new Map<string, { id: string; name: string; iconKey: string }>();

  const products: ImportedCatalogProduct[] = raw.items
    .filter((item) => item && item.id && !skipIds.has(String(item.id)) && item.name)
    .map((item) => {
      const sourceCat = String(item.cat || 'GENEL ÜRÜNLER');
      const mapped =
        CATEGORY_MAP_BY_SOURCE[sourceCat] || {
          id: sanitizeFirestoreId(`cat_${sourceCat.toLowerCase()}`),
          name: sourceCat,
          iconKey: 'tag',
        };
      seenCats.set(mapped.id, mapped);

      const imgs = Array.isArray(item.imgs) && item.imgs.length
        ? item.imgs
        : item.img
          ? [item.img]
          : [];
      const firstImg = imgs[0] || '';
      // Keep only http(s) or relative path URLs (never store huge base64 directly in Firestore docs)
      const safeImgUrl = /^https?:\/\//i.test(firstImg) || firstImg.startsWith('/') ? firstImg : '';
      const desc = String(item.desc || '').trim().slice(0, 1000);
      const variants = extractVariantsFromDesc(desc);
      const price = Number(item.price || 0);
      const sale = Number(item.sale || 0);
      const validSale = sale > 0 && sale < price ? sale : 0;
      const active = !item.off && price > 0;

      return {
        id: sanitizeFirestoreId(`cat_${String(item.id)}`).slice(0, 64),
        sourceId: String(item.id),
        name: String(item.name || '').trim().slice(0, 120),
        description: desc,
        sourceCategory: sourceCat,
        categoryId: mapped.id,
        categoryName: mapped.name,
        price,
        salePrice: validSale,
        stock: active ? 10 : 0,
        imageUrl: safeImgUrl,
        extraImageCount: Math.max(0, imgs.length - 1),
        variants: variants.length > 0 ? variants : ['Standart'],
        active,
        featured: validSale > 0,
      };
    });

  const categories = Array.from(seenCats.values()).map((c, idx) => ({
    id: c.id,
    name: c.name,
    iconKey: c.iconKey,
    sortOrder: idx + 1,
    active: true,
  }));

  return {
    sourceName: raw.name || 'F&H Store',
    whatsappNumber: String(raw.wa || '').replace(/\D/g, ''),
    social: {
      instagramHandle: raw.social?.ig || '',
      facebookUrl: raw.social?.fb || '',
      tiktokUrl: raw.social?.tt || '',
      pinterestUrl: raw.social?.pt || '',
      websiteUrl: raw.social?.web || '',
    },
    categories,
    products,
  };
}

export const CatalogImportSection: React.FC<CatalogImportSectionProps> = ({
  existingProducts,
  existingCategories,
  storeConfig,
  hasLiveAndroidSettings,
  hasLiveWebConfig,
  userId,
  busy,
  setBusy,
  notify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [bundle, setBundle] = useState<ImportedCatalogBundle>(HTML_IMPORTED_CATALOG);
  const [bundleLabel, setBundleLabel] = useState('F&H Store Katalog.html (hazır çıkarıldı)');

  const [includeInactive, setIncludeInactive] = useState(false);
  const [ensureCategories, setEnsureCategories] = useState(true);
  const [defaultStock, setDefaultStock] = useState('10');
  const [imageBaseUrl, setImageBaseUrl] = useState(() => {
    if (typeof window !== 'undefined' && /^https?:\/\//i.test(window.location.origin)) {
      const host = window.location.hostname;
      if (host.startsWith('ais-dev-') || host === 'localhost' || host === '127.0.0.1') {
        return '';
      }
      return window.location.origin;
    }
    return '';
  });

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Tümü');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(HTML_IMPORTED_CATALOG.products.filter((p) => p.active).map((p) => p.id))
  );

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return bundle.products.filter((p) => {
      if (!includeInactive && !p.active) return false;
      if (catFilter !== 'Tümü' && p.categoryName !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLocaleLowerCase('tr-TR').includes(q) ||
        p.categoryName.toLocaleLowerCase('tr-TR').includes(q) ||
        p.description.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [bundle.products, includeInactive, catFilter, search]);

  const categoryChoices = useMemo(() => {
    const set = new Set<string>();
    bundle.products.forEach((p) => set.add(p.categoryName));
    return ['Tümü', ...Array.from(set)];
  }, [bundle.products]);

  const stats = useMemo(() => {
    const total = bundle.products.length;
    const activeCount = bundle.products.filter((p) => p.active).length;
    const discountedCount = bundle.products.filter((p) => p.salePrice > 0 && p.salePrice < p.price).length;
    const withImageCount = bundle.products.filter((p) => Boolean(p.imageUrl)).length;
    return { total, activeCount, discountedCount, withImageCount };
  }, [bundle.products]);

  const toggleIncludeInactive = (checked: boolean) => {
    setIncludeInactive(checked);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const p of bundle.products) {
        if (!p.active) {
          if (checked) next.add(p.id);
          else next.delete(p.id);
        }
      }
      return next;
    });
  };

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleProducts.forEach((p) => next.add(p.id));
      return next;
    });
  };

  const clearAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleProducts.forEach((p) => next.delete(p.id));
      return next;
    });
  };

  const handleLoadCustomFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseCustomHtmlCatalog(text);
      if (!parsed || parsed.products.length === 0) {
        notify('error', 'Bu HTML dosyasında uygun katalog verisi bulunamadı.');
        return;
      }
      setBundle(parsed);
      setBundleLabel(file.name);
      setCatFilter('Tümü');
      setSelectedIds(new Set(parsed.products.filter((p) => p.active).map((p) => p.id)));
      notify('success', `${file.name} dosyasından ${parsed.products.length} ürün okundu.`);
    } catch {
      notify('error', 'HTML dosyası okunurken bir hata oluştu.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const resolveImageUrl = (rawUrl: string): string => {
    if (!rawUrl) return '';
    if (/^https?:\/\//i.test(rawUrl)) return clampString(rawUrl, 500);
    const trimmedBase = imageBaseUrl.trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(trimmedBase) && rawUrl.startsWith('/')) {
      return clampString(`${trimmedBase}${rawUrl}`, 500);
    }
    // Relative /assets/... paths can be rejected by strict Firestore URL rules and fail on Android;
    // send empty string so the web storefront resolves bundled images by product ID cleanly.
    return '';
  };

  const handleImportProducts = async () => {
    const chosen = bundle.products.filter((p) => selectedIds.has(p.id));
    if (chosen.length === 0) {
      notify('error', 'İçe aktarmak için en az 1 ürün seçin.');
      return;
    }

    setBusy(true);
    try {
      const existingCatMap = new Map(existingCategories.map((c) => [c.id, c]));
      const existingProductIds = new Set(existingProducts.map((p) => p.id));
      const fallbackStock = Math.round(clampNumber(Number(defaultStock), 0, 100000));

      // Step 1: Create only truly missing categories in their own isolated try/catch
      const failedCategories: string[] = [];
      if (ensureCategories) {
        const missingCats = bundle.categories.filter((c) => {
          const used = chosen.some((p) => p.categoryId === c.id);
          return used && !existingCatMap.has(c.id);
        });
        for (const cat of missingCats) {
          const catId = sanitizeFirestoreId(cat.id);
          try {
            await setDoc(doc(db, 'categories', catId), {
              name: clampString(cat.name, 60),
              iconKey: cat.iconKey || 'tag',
              sortOrder: cat.sortOrder,
              active: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            existingCatMap.set(catId, {
              id: catId,
              name: clampString(cat.name, 60),
              iconKey: cat.iconKey || 'tag',
              sortOrder: cat.sortOrder,
              active: true,
            });
          } catch (catError) {
            const info = buildFirestoreErrorInfo(
              catError,
              OperationType.CREATE,
              `categories/${catId}`
            );
            console.error('Firestore Error: ', JSON.stringify(info));
            failedCategories.push(cat.name);
          }
        }
      }

      // Step 2: Write products individually with create/update separation & retry
      // so one rejected document never blocks the rest or hides the real failing path.
      let createdCount = 0;
      let updatedCount = 0;
      let consecutivePermissionErrors = 0;
      let firstFailedPath = '';
      let firstFailedReason = '';
      const failedProducts: string[] = [];

      for (const item of chosen) {
        const safeId = sanitizeFirestoreId(item.id);
        const matchedExistingCat = existingCatMap.get(item.categoryId);
        const categoryName = clampString(matchedExistingCat?.name || item.categoryName, 60);
        const stock = item.active ? fallbackStock : 0;
        const basePayload = {
          name: clampString(item.name, 120),
          description: clampString(item.description, 1000),
          categoryId: sanitizeFirestoreId(item.categoryId),
          categoryName,
          price: clampNumber(item.price, 0, 10000000),
          salePrice: clampNumber(item.salePrice, 0, 10000000),
          stock,
          imageUrl: resolveImageUrl(item.imageUrl),
          shopierUrl: '',
          dolapUrl: '',
          gardropsUrl: '',
          featured: item.featured,
          active: item.active,
          updatedAt: serverTimestamp(),
        };
        const ref = doc(db, 'products', safeId);

        try {
          if (existingProductIds.has(safeId)) {
            await updateDoc(ref, basePayload);
            updatedCount += 1;
          } else {
            try {
              await setDoc(ref, {
                ...basePayload,
                createdAt: serverTimestamp(),
              });
              createdCount += 1;
            } catch (createErr) {
              // If the document already existed outside the loaded list, retry as update without createdAt
              const code =
                typeof createErr === 'object' && createErr !== null && 'code' in createErr
                  ? String((createErr as { code?: unknown }).code || '')
                  : '';
              if (code === 'permission-denied') {
                await updateDoc(ref, basePayload);
                updatedCount += 1;
              } else {
                throw createErr;
              }
            }
          }
          consecutivePermissionErrors = 0;
        } catch (itemError) {
          const op = existingProductIds.has(safeId) ? OperationType.UPDATE : OperationType.CREATE;
          const errPath = `products/${safeId}`;
          const info = buildFirestoreErrorInfo(itemError, op, errPath);
          console.error('Firestore Error: ', JSON.stringify(info));
          failedProducts.push(item.name);

          const msg = itemError instanceof Error ? itemError.message : String(itemError);
          if (!firstFailedPath) {
            firstFailedPath = errPath;
            firstFailedReason = msg;
          }
          if (msg.toLowerCase().includes('permission')) {
            consecutivePermissionErrors += 1;
            if (consecutivePermissionErrors >= 3) {
              break;
            }
          }
        }
      }

      const succeededTotal = createdCount + updatedCount;
      if (succeededTotal === 0) {
        const isPerm = firstFailedReason.toLowerCase().includes('permission');
        notify(
          'error',
          isPerm
            ? `Yazma izni reddedildi (${firstFailedPath || 'products'}). Android veritabanı güvenlik kurallarında fhstore003@gmail.com / admins yetkisi eksik veya ürün şeması farklı olabilir.`
            : `Hiçbir ürün aktarılamadı (${firstFailedPath || 'products'}).`
        );
        return;
      }

      const usedEmptyFallback =
        !imageBaseUrl.trim() && chosen.some((p) => p.imageUrl.startsWith('/'));
      const warningParts: string[] = [];
      if (failedCategories.length > 0) {
        warningParts.push(`${failedCategories.length} kategori eklenemedi`);
      }
      if (failedProducts.length > 0) {
        warningParts.push(`${failedProducts.length} ürün atlandı (${firstFailedPath})`);
      }
      notify(
        failedProducts.length > 0 ? 'error' : 'success',
        `${succeededTotal} ürün aktarıldı (${createdCount} yeni, ${updatedCount} güncel).${
          warningParts.length > 0 ? ` Uyarı: ${warningParts.join(', ')}.` : ''
        }${
          usedEmptyFallback
            ? ' Görseller webde otomatik görünür; mobilde de görünmesi için Vercel https:// adresini girip tekrar aktarabilirsin.'
            : ''
        }`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleImportContactLinks = async () => {
    setBusy(true);
    try {
      const igHandle = normalizeInstagramHandle(bundle.social.instagramHandle);
      const androidPayload = {
        storeName: clampString(bundle.sourceName || storeConfig.storeName, 80),
        announcement: clampString(storeConfig.announcement, 240),
        whatsappNumber: clampString(bundle.whatsappNumber || storeConfig.whatsappNumber, 30),
        shopierStoreUrl: clampString(storeConfig.shopierStoreUrl, 500),
        dolapProfileUrl: clampString(storeConfig.dolapStoreUrl, 500),
        gardropsProfileUrl: clampString(storeConfig.gardropsStoreUrl, 500),
        updatedAt: serverTimestamp(),
      };
      const webPayload = {
        storeName: clampString(bundle.sourceName || storeConfig.storeName, 80),
        tagline: clampString(storeConfig.tagline, 160),
        whatsappNumber: clampString(bundle.whatsappNumber || storeConfig.whatsappNumber, 30),
        shopierStoreUrl: clampString(storeConfig.shopierStoreUrl, 500),
        dolapStoreUrl: clampString(storeConfig.dolapStoreUrl, 500),
        gardropsStoreUrl: clampString(storeConfig.gardropsStoreUrl, 500),
        androidAppUrl: clampString(storeConfig.androidAppUrl, 500),
        instagramHandle: clampString(igHandle || storeConfig.instagramHandle, 80),
        tiktokUrl: clampString(bundle.social.tiktokUrl || storeConfig.tiktokUrl, 500),
        facebookUrl: clampString(bundle.social.facebookUrl || storeConfig.facebookUrl, 500),
        youtubeUrl: clampString(storeConfig.youtubeUrl, 500),
        pinterestUrl: clampString(bundle.social.pinterestUrl || storeConfig.pinterestUrl, 500),
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      };

      const androidRef = doc(db, 'store_settings', 'main');
      if (hasLiveAndroidSettings) await updateDoc(androidRef, androidPayload);
      else await setDoc(androidRef, androidPayload);

      const webRef = doc(webDb, 'storeConfig', 'main');
      if (hasLiveWebConfig) await updateDoc(webRef, webPayload);
      else await setDoc(webRef, webPayload);

      notify('success', 'HTML katalogdaki WhatsApp ve sosyal medya linkleri mağazaya aktarıldı.');
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.WRITE, 'store_settings/main');
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'İletişim bilgileri güncellenirken hata oluştu.');
    } finally {
      setBusy(false);
    }
  };

  const selectedCount = bundle.products.filter((p) => selectedIds.has(p.id)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] p-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#111315]">{bundleLabel}</p>
          <p className="text-xs text-[#5C5E62] tabular-nums">
            {stats.total} gerçek ürün · {stats.activeCount} aktif · {stats.discountedCount} indirimli · {stats.withImageCount} görselli
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".html,.htm"
            className="hidden"
            onChange={handleLoadCustomFile}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3 py-1.5 text-xs font-medium text-[#111315] hover:bg-[#F1EFEA]"
          >
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Başka HTML Yükle</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleImportProducts}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#242E34] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1A2227] disabled:opacity-60"
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Seçilen {selectedCount} Ürünü Mağazaya Aktar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E4DFD5] bg-white p-4 md:grid-cols-12">
        <div className="md:col-span-6">
          <label className="flex items-center gap-1.5 text-xs font-medium text-[#4A4C50]">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Görsel Site Adresi (mobil uygulamada görsellerin görünmesi için)</span>
          </label>
          <input
            type="text"
            value={imageBaseUrl}
            onChange={(e) => setImageBaseUrl(e.target.value)}
            placeholder="https://siteadi.vercel.app"
            className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-xs focus:border-[#242E34] focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-[#6B7280]">
            Canlı Vercel adresini yazarsan hem webde hem mobilde tüm ürün fotoğrafları sorunsuz açılır.
          </p>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#4A4C50]">Başlangıç Stoku</label>
          <input
            type="number"
            min="0"
            max="10000"
            value={defaultStock}
            onChange={(e) => setDefaultStock(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-3 py-2 text-xs tabular-nums focus:border-[#242E34] focus:outline-none"
          />
        </div>

        <div className="flex flex-col justify-center gap-2 md:col-span-4">
          <label className="flex items-center gap-2 text-xs text-[#111315]">
            <input
              type="checkbox"
              checked={ensureCategories}
              onChange={(e) => setEnsureCategories(e.target.checked)}
              className="h-4 w-4 accent-[#242E34]"
            />
            <span>Eksik kategorileri otomatik ekle</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#111315]">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => toggleIncludeInactive(e.target.checked)}
              className="h-4 w-4 accent-[#242E34]"
            />
            <span>Pasif / fiyatsız ürünleri de göster ({stats.total - stats.activeCount})</span>
          </label>
        </div>
      </div>

      {bundle.whatsappNumber && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4DFD5] bg-[#FBF4EF] px-4 py-3">
          <p className="text-xs text-[#242E34]">
            HTML katalogda bulunan bilgiler: WhatsApp <strong className="tabular-nums">{bundle.whatsappNumber}</strong> · Instagram, Facebook, TikTok ve Pinterest linkleri.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleImportContactLinks}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#242E34] bg-white px-3 py-1 text-xs font-semibold text-[#242E34] hover:bg-[#F5E7DC]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>İletişim &amp; Sosyal Linkleri Aktar</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ürün ara..."
              className="w-52 rounded-lg border border-[#DCD6C8] bg-white py-1.5 pl-8 pr-3 text-xs focus:border-[#242E34] focus:outline-none"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-lg border border-[#DCD6C8] bg-white px-3 py-1.5 text-xs focus:border-[#242E34] focus:outline-none"
          >
            {categoryChoices.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={selectAllVisible}
            className="rounded-md border border-[#DCD6C8] px-2.5 py-1 font-medium text-[#111315] hover:bg-[#F1EFEA]"
          >
            Görünenleri Seç
          </button>
          <button
            type="button"
            onClick={clearAllVisible}
            className="rounded-md border border-[#DCD6C8] px-2.5 py-1 font-medium text-[#5C5E62] hover:bg-[#F1EFEA]"
          >
            Seçimi Temizle
          </button>
        </div>
      </div>

      <div className="max-h-[420px] divide-y divide-[#ECEAE4] overflow-y-auto rounded-xl border border-[#E4DFD5] bg-white">
        {visibleProducts.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#6B7280]">
            Filtreye uyan ürün bulunamadı.
          </p>
        ) : (
          visibleProducts.map((item) => {
            const checked = selectedIds.has(item.id);
            const hasDiscount = item.salePrice > 0 && item.salePrice < item.price;
            const discountPct = hasDiscount
              ? Math.round((1 - item.salePrice / item.price) * 100)
              : 0;

            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center gap-3 p-3 transition-colors ${
                  checked ? 'bg-white hover:bg-[#F8F6F1]' : 'bg-[#FAFAF8] opacity-75 hover:opacity-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleProduct(item.id)}
                  className="h-4 w-4 shrink-0 accent-[#242E34]"
                />
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#ECEAE4] bg-[#EFECE4]">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#9CA3AF]">
                      <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#111315]">
                      {item.name}
                    </p>
                    {!item.active && (
                      <span className="text-[11px] font-medium text-[#991B1B]">
                        · Pasif / Fiyatsız
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#5C5E62] tabular-nums">
                    <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{item.categoryName}</span>
                    {item.price > 0 ? (
                      <>
                        <span>·</span>
                        {hasDiscount ? (
                          <>
                            <span className="font-semibold text-[#111315]">
                              {formatTRY(item.salePrice)}
                            </span>
                            <span className="line-through text-[#8D9297]">
                              {formatTRY(item.price)}
                            </span>
                            <span className="font-semibold text-[#B91C1C]">
                              %{discountPct} indirim
                            </span>
                          </>
                        ) : (
                          <span className="font-semibold text-[#111315]">
                            {formatTRY(item.price)}
                          </span>
                        )}
                      </>
                    ) : (
                      <span>· Fiyat belirtilmemiş</span>
                    )}
                    {item.variants.length > 0 && item.variants[0] !== 'Standart' && (
                      <>
                        <span>·</span>
                        <span className="truncate max-w-[200px]">
                          Renk: {item.variants.join(', ')}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
};
