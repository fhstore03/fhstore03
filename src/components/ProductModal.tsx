import React, { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Boxes, ExternalLink, Minus, Plus, Receipt, Share2, ShoppingBag, X } from 'lucide-react';
import { auth, db } from '../firebase';
import { OrderChannel, OrderReceiptData, Product, StoreConfig } from '../types';
import {
  buildSingleProductWhatsAppUrl,
  buildWholesaleWhatsAppUrl,
  formatTRY,
  resolveChannelUrl,
} from '../utils/orderLinks';
import { buildReceiptNo, formatReceiptDate } from '../utils/receiptUtils';
import { DolapIcon, GardropsIcon, ShopierIcon, WhatsAppIcon } from './ChannelIcons';
import { ProductImage } from './ProductImage';

interface ProductModalProps {
  product: Product | null;
  storeConfig: StoreConfig;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onShareProduct: (product: Product) => void;
  onSaveReceipt: (receipt: OrderReceiptData) => void;
  onOpenReceipt: (receipt: OrderReceiptData) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  storeConfig,
  onClose,
  onAddToCart,
  onShareProduct,
  onSaveReceipt,
  onOpenReceipt,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [recentReceipt, setRecentReceipt] = useState<OrderReceiptData | null>(null);

  useEffect(() => {
    setSelectedVariant('');
    setQuantity(1);
    setRecentReceipt(null);
  }, [product?.id]);

  if (!product) return null;

  const variants = product.variants.length > 0 ? product.variants : ['Standart'];
  const showVariants = !(variants.length === 1 && variants[0] === 'Standart');
  const activeVariant =
    selectedVariant && variants.includes(selectedVariant) ? selectedVariant : variants[0];

  const maxQty = product.stock > 0 ? Math.min(20, product.stock) : 1;
  const safeQty = Math.min(quantity, maxQty);

  const whatsappUrl = buildSingleProductWhatsAppUrl(
    product,
    activeVariant,
    safeQty,
    storeConfig
  );
  const wholesaleUrl = buildWholesaleWhatsAppUrl(
    storeConfig,
    product.title,
    Math.max(10, safeQty)
  );
  const shopierUrl = resolveChannelUrl(product.shopierUrl, storeConfig.shopierStoreUrl);
  const dolapUrl = resolveChannelUrl(product.dolapUrl, storeConfig.dolapStoreUrl);
  const gardropsUrl = resolveChannelUrl(product.gardropsUrl, storeConfig.gardropsStoreUrl);

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToCart(product, activeVariant, safeQty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const buildProductReceipt = (channel: OrderChannel): OrderReceiptData => {
    const unitOriginal =
      product.compareAtPrice > product.price ? product.compareAtPrice : product.price;
    const discountApplied =
      product.compareAtPrice > product.price
        ? (product.compareAtPrice - product.price) * safeQty
        : 0;
    return {
      receiptNo: buildReceiptNo(product.id),
      createdAtText: formatReceiptDate(),
      channel,
      statusText: 'Sipariş Oluşturuldu',
      customerName: auth.currentUser?.displayName || '',
      customerPhone: '',
      customerNote: product.whatsappNote || '',
      items: [
        {
          title: product.title,
          variant: showVariants ? activeVariant : undefined,
          quantity: safeQty,
          unitPrice: product.price,
          lineTotal: product.price * safeQty,
        },
      ],
      subtotal: unitOriginal * safeQty,
      discountApplied,
      totalAmount: product.price * safeQty,
    };
  };

  const logSignedInOrder = (channel: OrderChannel) => {
    const receipt = buildProductReceipt(channel);
    setRecentReceipt(receipt);
    onSaveReceipt(receipt);

    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const discountApplied =
      product.compareAtPrice > product.price
        ? (product.compareAtPrice - product.price) * safeQty
        : 0;
    void addDoc(collection(db, 'orders'), {
      userId: currentUser.uid,
      userEmail: currentUser.email || '',
      customerName: currentUser.displayName || '',
      customerPhone: '',
      customerNote: product.whatsappNote || '',
      channel,
      primaryProductId: product.id,
      itemsSummary: `${product.title}${showVariants ? ` (${activeVariant})` : ''} x${safeQty}`,
      itemCount: safeQty,
      totalAmount: product.price * safeQty,
      discountApplied,
      status: 'pending',
      adminNote: `Web vitrininden yönlendirildi · Fiş: ${receipt.receiptNo}`,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch(() => {
      // Never block external marketplace/WhatsApp order navigation
    });
  };

  const handleOpenProductReceipt = () => {
    const receipt = recentReceipt || buildProductReceipt('whatsapp');
    setRecentReceipt(receipt);
    onSaveReceipt(receipt);
    onOpenReceipt(receipt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-[#E6E4DD] bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShareProduct(product)}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#111315] shadow-sm transition-colors hover:bg-[#F1EFEA]"
            aria-label="Ürünü paylaş"
            title="Arkadaşına tavsiye et"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#111315] shadow-sm transition-colors hover:bg-[#F1EFEA]"
            aria-label="Ürün detayını kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-[4/3] w-full bg-[#EFECE4] md:aspect-auto md:h-full">
          <ProductImage
            src={product.imageUrl}
            alt={product.title}
            category={product.category}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#5C5E62]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className={product.inStock ? 'text-[#242E34]' : 'text-[#991B1B]'}>
                {product.inStock
                  ? product.stock > 0
                    ? `Stokta (${product.stock} adet)`
                    : 'Stokta Var'
                  : 'Tükendi'}
              </span>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-2xl font-medium leading-tight text-[#111315]"
            >
              {product.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-xl font-semibold tabular-nums text-[#111315]">
                {formatTRY(product.price)}
              </span>
              {product.compareAtPrice > product.price && (
                <>
                  <span className="text-sm tabular-nums text-[#8C8980] line-through">
                    {formatTRY(product.compareAtPrice)}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#B91C1C]">
                    · %
                    {Math.round(
                      ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
                    )}{' '}
                    indirim
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4A4C50]">
              {product.description || 'Mağazamızın özenle seçilmiş koleksiyon ürünü.'}
            </p>

            {showVariants && (
              <div className="mt-6">
                <span className="block text-xs font-semibold text-[#111315]">Seçenek / Beden</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const isActive = variant === activeVariant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'border-[#242E34] bg-[#242E34] text-white'
                            : 'border-[#DCD6C8] bg-white text-[#111315] hover:bg-[#F1EFEA]'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center gap-4">
              <span className="text-xs font-semibold text-[#111315]">Adet</span>
              <div className="inline-flex items-center rounded-lg border border-[#DCD6C8] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center text-[#111315] hover:bg-[#F1EFEA]"
                  aria-label="Adet azalt"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums text-[#111315]">
                  {safeQty}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="flex h-10 w-10 items-center justify-center text-[#111315] hover:bg-[#F1EFEA]"
                  aria-label="Adet artır"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-3 border-t border-[#ECEAE4] pt-5">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#242E34] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227] disabled:cursor-not-allowed disabled:bg-[#B8B5AD]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {!product.inStock
                  ? 'Stokta Yok'
                  : addedFeedback
                    ? 'Sepete Eklendi'
                    : `Sepete Ekle · ${formatTRY(product.price * safeQty)}`}
              </span>
            </button>

            <div>
              <p className="mb-2 text-xs font-medium text-[#5C5E62]">
                Uygulama kurmadan doğrudan sipariş verin:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logSignedInOrder('whatsapp')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#25D366]/35 bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7] whitespace-nowrap"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-3 py-2 text-xs text-[#8C8980]">
                    WhatsApp Ayarlanmadı
                  </span>
                )}

                {shopierUrl ? (
                  <a
                    href={shopierUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logSignedInOrder('shopier')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#F1EFEA] whitespace-nowrap"
                  >
                    <ShopierIcon className="h-4 w-4 shrink-0" />
                    <span>Shopier</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#5C5E62]" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-3 py-2 text-xs text-[#8C8980]">
                    Shopier Yok
                  </span>
                )}

                {dolapUrl ? (
                  <a
                    href={dolapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logSignedInOrder('dolap')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#F1EFEA] whitespace-nowrap"
                  >
                    <DolapIcon className="h-4 w-4 shrink-0" />
                    <span>Dolap</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#5C5E62]" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-3 py-2 text-xs text-[#8C8980]">
                    Dolap Yok
                  </span>
                )}

                {gardropsUrl ? (
                  <a
                    href={gardropsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logSignedInOrder('gardrops')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#F1EFEA] whitespace-nowrap"
                  >
                    <GardropsIcon className="h-4 w-4 shrink-0" />
                    <span>Gardrops</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#5C5E62]" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-3 py-2 text-xs text-[#8C8980]">
                    Gardrops Yok
                  </span>
                )}
              </div>
            </div>

            {recentReceipt ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs">
                <span className="font-medium text-[#166534]">
                  Sipariş belgeniz hazır ({recentReceipt.receiptNo})
                </span>
                <button
                  type="button"
                  onClick={handleOpenProductReceipt}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#166534] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#14532D]"
                >
                  <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Fişi Aç / İndir</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenProductReceipt}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg border border-[#DCD6C8] bg-[#F8F6F1] px-3 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#EFECE4]"
              >
                <Receipt className="h-3.5 w-3.5 text-[#A8623B]" aria-hidden="true" />
                <span>Sipariş Bilgi Fişi / Belge Oluştur</span>
              </button>
            )}

            {wholesaleUrl && (
              <a
                href={wholesaleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
              >
                <Boxes className="h-3.5 w-3.5 text-[#A8623B]" aria-hidden="true" />
                <span>Toptan / Koli Fiyatı Teklifi Al</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
