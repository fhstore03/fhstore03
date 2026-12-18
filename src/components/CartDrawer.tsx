import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Minus, Plus, Receipt, ShoppingBag, Trash2, X } from 'lucide-react';
import { auth, db } from '../firebase';
import { CartItem, OrderChannel, OrderReceiptData, StoreConfig } from '../types';
import { buildCartWhatsAppUrl, formatTRY, sanitizeExternalUrl } from '../utils/orderLinks';
import { buildReceiptNo, formatReceiptDate } from '../utils/receiptUtils';
import { DolapIcon, GardropsIcon, ShopierIcon, WhatsAppIcon } from './ChannelIcons';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  storeConfig: StoreConfig;
  lastReceipt: OrderReceiptData | null;
  onSaveReceipt: (receipt: OrderReceiptData) => void;
  onOpenReceipt: (receipt: OrderReceiptData) => void;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  storeConfig,
  lastReceipt,
  onSaveReceipt,
  onOpenReceipt,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [recentReceipt, setRecentReceipt] = useState<OrderReceiptData | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const whatsappCartUrl = buildCartWhatsAppUrl(items, storeConfig, customerName, customerNote);
  const shopierUrl = sanitizeExternalUrl(storeConfig.shopierStoreUrl);
  const dolapUrl = sanitizeExternalUrl(storeConfig.dolapStoreUrl);
  const gardropsUrl = sanitizeExternalUrl(storeConfig.gardropsStoreUrl);

  const buildCartReceipt = (channel: OrderChannel): OrderReceiptData => ({
    receiptNo: buildReceiptNo(),
    createdAtText: formatReceiptDate(),
    channel,
    statusText: 'Sipariş Oluşturuldu',
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    customerNote: customerNote.trim(),
    items: items.map((item) => ({
      title: item.title,
      variant: item.variant,
      quantity: item.quantity,
      unitPrice: item.price,
      lineTotal: item.price * item.quantity,
    })),
    subtotal,
    discountApplied: 0,
    totalAmount: subtotal,
  });

  const handleChannelCheckout = (channel: OrderChannel) => {
    if (items.length === 0) return;
    const receipt = buildCartReceipt(channel);
    setRecentReceipt(receipt);
    onSaveReceipt(receipt);

    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const summary = items
      .map((item) => `${item.title} (${item.variant}) x${item.quantity}`)
      .join(', ')
      .slice(0, 500);
    void addDoc(collection(db, 'orders'), {
      userId: currentUser.uid,
      userEmail: currentUser.email || '',
      customerName: customerName.trim() || currentUser.displayName || '',
      customerPhone: customerPhone.trim(),
      customerNote: customerNote.trim(),
      channel,
      primaryProductId: items[0].productId,
      itemsSummary: summary,
      itemCount: totalCount,
      totalAmount: subtotal,
      discountApplied: 0,
      status: 'pending',
      adminNote: `Web sepetinden yönlendirildi · Fiş: ${receipt.receiptNo}`,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch(() => {
      // Never block guest or customer checkout links
    });
  };

  const handlePreviewReceipt = () => {
    if (items.length === 0) return;
    const receipt = buildCartReceipt('whatsapp');
    setRecentReceipt(receipt);
    onSaveReceipt(receipt);
    onOpenReceipt(receipt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ECEAE4] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#242E34]" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="font-display text-xl font-medium text-[#111315]">
              Sepetim
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5C5E62] hover:bg-[#F1EFEA] hover:text-[#111315]"
            aria-label="Sepeti kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[#B8B5AD]" aria-hidden="true" />
              <p className="mt-3 text-base font-medium text-[#111315]">Sepetiniz şu an boş</p>
              <p className="mt-1 max-w-xs text-sm text-[#5C5E62]">
                Beğendiğiniz ürünleri sepete ekleyip tek mesajla WhatsApp üzerinden sipariş verebilirsiniz.
              </p>
              {lastReceipt && (
                <button
                  type="button"
                  onClick={() => onOpenReceipt(lastReceipt)}
                  className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DCD6C8] bg-[#F8F6F1] px-4 py-2 text-xs font-semibold text-[#242E34] hover:bg-[#EFECE4]"
                >
                  <Receipt className="h-4 w-4 text-[#A8623B]" aria-hidden="true" />
                  <span>Son Sipariş Fişini Aç ({lastReceipt.receiptNo})</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}__${item.variant}`}
                  className="flex gap-4 border-b border-[#ECEAE4] pb-4"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EFECE4]">
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#111315]">{item.title}</h3>
                        <p className="text-xs text-[#5C5E62]">{item.variant}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variant)}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#8C8980] hover:bg-[#F1EFEA] hover:text-[#991B1B]"
                        aria-label={`${item.title} ürününü kaldır`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#DCD6C8]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.variant, -1)}
                          className="flex h-8 w-8 items-center justify-center text-[#111315] hover:bg-[#F1EFEA]"
                          aria-label="Adet azalt"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.variant, 1)}
                          className="flex h-8 w-8 items-center justify-center text-[#111315] hover:bg-[#F1EFEA]"
                          aria-label="Adet artır"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[#111315]">
                        {formatTRY(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="cart-name" className="block text-xs font-medium text-[#4A4C50]">
                    Adınız Soyadınız (İsteğe Bağlı)
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Örn. Ayşe Yılmaz"
                    maxLength={80}
                    className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm text-[#111315] placeholder:text-[#9CA3AF] focus:border-[#242E34] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cart-phone" className="block text-xs font-medium text-[#4A4C50]">
                    Telefon Numaranız (İsteğe Bağlı)
                  </label>
                  <input
                    id="cart-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    maxLength={30}
                    className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm text-[#111315] placeholder:text-[#9CA3AF] focus:border-[#242E34] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cart-note" className="block text-xs font-medium text-[#4A4C50]">
                    Teslimat Şehri / Notunuz (İsteğe Bağlı)
                  </label>
                  <input
                    id="cart-note"
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Örn. İstanbul, hediye paketi rica ederim"
                    maxLength={160}
                    className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2 text-sm text-[#111315] placeholder:text-[#9CA3AF] focus:border-[#242E34] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#ECEAE4] bg-[#F8F6F1] px-6 py-5">
            <div className="flex items-center justify-between text-base font-semibold text-[#111315]">
              <span>Ara Toplam</span>
              <span className="tabular-nums">{formatTRY(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-[#5C5E62]">
              Sipariş özetiniz otomatik olarak hazırlanır; uygulama kurmadan onaylayabilirsiniz.
            </p>

            <div className="mt-4 space-y-2.5">
              {recentReceipt && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-xs">
                  <span className="font-medium text-[#166534]">
                    Sipariş belgeniz hazır ({recentReceipt.receiptNo})
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenReceipt(recentReceipt)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#166534] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#14532D]"
                  >
                    <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Fişi Aç / İndir</span>
                  </button>
                </div>
              )}

              {whatsappCartUrl ? (
                <a
                  href={whatsappCartUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleChannelCheckout('whatsapp')}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#242E34] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp ile Sepeti Sipariş Et</span>
                </a>
              ) : (
                <div className="rounded-lg border border-[#E4DFD5] bg-white px-4 py-2.5 text-center text-xs text-[#5C5E62]">
                  Yönetim panelinden WhatsApp numarası eklendiğinde buradan direkt sipariş alınır.
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {shopierUrl && (
                  <a
                    href={shopierUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleChannelCheckout('shopier')}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-2 text-xs font-medium text-[#111315] hover:bg-[#F1EFEA]"
                  >
                    <ShopierIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Shopier</span>
                  </a>
                )}
                {dolapUrl && (
                  <a
                    href={dolapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleChannelCheckout('dolap')}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-2 text-xs font-medium text-[#111315] hover:bg-[#F1EFEA]"
                  >
                    <DolapIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Dolap</span>
                  </a>
                )}
                {gardropsUrl && (
                  <a
                    href={gardropsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleChannelCheckout('gardrops')}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-2 text-xs font-medium text-[#111315] hover:bg-[#F1EFEA]"
                  >
                    <GardropsIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Gardrops</span>
                  </a>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handlePreviewReceipt}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#242E34] hover:bg-[#EFECE4]"
                >
                  <Receipt className="h-3.5 w-3.5 text-[#A8623B]" aria-hidden="true" />
                  <span>Sipariş Fişi Oluştur</span>
                </button>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="py-1.5 text-xs font-medium text-[#5C5E62] underline-offset-4 hover:text-[#111315] hover:underline"
                >
                  Sepeti Temizle
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
