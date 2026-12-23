import { CartItem, Product, StoreConfig } from '../types';

export function formatTRY(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) {
    return `9${digits}`;
  }
  if (digits.startsWith('5') && digits.length === 10) {
    return `90${digits}`;
  }
  return digits;
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function buildInstagramUrl(handleOrUrl: string): string {
  const trimmed = handleOrUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  const cleanHandle = trimmed.replace(/^@+/, '').replace(/\/+$/, '');
  if (!cleanHandle) return '';
  if (cleanHandle.includes('instagram.com')) {
    return `https://${cleanHandle}`;
  }
  return `https://www.instagram.com/${cleanHandle}`;
}

export function buildSingleProductWhatsAppUrl(
  product: Product,
  variant: string,
  quantity: number,
  config: StoreConfig
): string {
  const phone = normalizeWhatsAppNumber(config.whatsappNumber);
  if (!phone) return '';
  const total = product.price * quantity;
  const lines = [
    `Merhaba ${config.storeName}, web vitrininizden sipariş vermek istiyorum:`,
    `• Ürün: ${product.title}`,
    `• Seçenek: ${variant}`,
    `• Adet: ${quantity}`,
    `• Tutar: ${formatTRY(total)}`,
  ];
  if (product.whatsappNote) {
    lines.push(`• Not: ${product.whatsappNote}`);
  }
  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export function buildCartWhatsAppUrl(
  items: CartItem[],
  config: StoreConfig,
  customerName: string,
  customerNote: string
): string {
  const phone = normalizeWhatsAppNumber(config.whatsappNumber);
  if (!phone || items.length === 0) return '';
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemLines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.title} (${item.variant}) × ${item.quantity} — ${formatTRY(item.price * item.quantity)}`
  );
  const lines = [
    `Merhaba ${config.storeName}, sepetimdeki ürünler için sipariş oluşturmak istiyorum:`,
    '',
    ...itemLines,
    '',
    `Toplam Tutar: ${formatTRY(subtotal)}`,
  ];
  if (customerName.trim()) {
    lines.push(`Ad Soyad: ${customerName.trim()}`);
  }
  if (customerNote.trim()) {
    lines.push(`Teslimat / Not: ${customerNote.trim()}`);
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function resolveChannelUrl(
  productSpecificUrl: string,
  storeFallbackUrl: string
): string {
  const specific = sanitizeExternalUrl(productSpecificUrl);
  if (specific) return specific;
  return sanitizeExternalUrl(storeFallbackUrl);
}

export function buildWholesaleWhatsAppUrl(
  config: StoreConfig,
  productTitle?: string,
  quantityHint?: number
): string {
  const phone = normalizeWhatsAppNumber(config.whatsappNumber);
  if (!phone) return '';
  const lines = [
    `Merhaba ${config.storeName}, toptan / kurumsal alım için fiyat teklifi almak istiyorum.`,
  ];
  if (productTitle) {
    lines.push(`• Ürün: ${productTitle}`);
  }
  if (quantityHint && quantityHint > 0) {
    lines.push(`• Tahmini Adet: ${quantityHint}+`);
  }
  lines.push('• Koli / toplu fiyat ve kargo koşullarını paylaşabilir misiniz?');
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
