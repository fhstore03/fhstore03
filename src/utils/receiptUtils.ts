import { OrderChannel, OrderReceiptData } from '../types';
import { formatTRY } from './orderLinks';

export function buildReceiptNo(seedId?: string): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = seedId
    ? seedId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase().padStart(4, '0')
    : String(Math.floor(1000 + Math.random() * 9000));
  return `FHS-${yyyy}${mm}${dd}-${suffix}`;
}

export function formatReceiptDate(date = new Date()): string {
  return date.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatChannelLabel(channel: OrderChannel): string {
  switch (channel) {
    case 'whatsapp':
      return 'WhatsApp Sipariş';
    case 'shopier':
      return 'Shopier Mağaza';
    case 'dolap':
      return 'Dolap Mağaza';
    case 'gardrops':
      return 'Gardrops Mağaza';
  }
}

export function formatOrderStatusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'Sipariş Alındı / Beklemede';
    case 'preparing':
      return 'Hazırlanıyor';
    case 'shipped':
      return 'Kargoya Verildi';
    case 'completed':
      return 'Tamamlandı';
    case 'cancelled':
      return 'İptal Edildi';
    default:
      return status || 'Sipariş Alındı';
  }
}

export function buildReceiptPlainText(
  receipt: OrderReceiptData,
  storeName: string,
  storeUrl: string
): string {
  const lines: string[] = [
    `${storeName} — SİPARİŞ BİLGİ FİŞİ`,
    `Belge No: ${receipt.receiptNo}`,
    `Tarih: ${receipt.createdAtText}`,
    `Sipariş Kanalı: ${formatChannelLabel(receipt.channel)}`,
    `Durum: ${receipt.statusText}`,
    '',
  ];

  if (receipt.customerName || receipt.customerPhone || receipt.customerNote) {
    lines.push('Müşteri Bilgileri:');
    if (receipt.customerName) lines.push(`- Ad Soyad: ${receipt.customerName}`);
    if (receipt.customerPhone) lines.push(`- Telefon: ${receipt.customerPhone}`);
    if (receipt.customerNote) lines.push(`- Teslimat / Not: ${receipt.customerNote}`);
    lines.push('');
  }

  lines.push('Ürünler:');
  receipt.items.forEach((item, idx) => {
    const variantPart = item.variant ? ` (${item.variant})` : '';
    lines.push(
      `${idx + 1}. ${item.title}${variantPart} · ${item.quantity} adet × ${formatTRY(item.unitPrice)} = ${formatTRY(item.lineTotal)}`
    );
  });

  lines.push('');
  if (receipt.discountApplied > 0) {
    lines.push(`Ara Toplam: ${formatTRY(receipt.subtotal)}`);
    lines.push(`İndirim: -${formatTRY(receipt.discountApplied)}`);
  }
  lines.push(`GENEL TOPLAM: ${formatTRY(receipt.totalAmount)}`);
  lines.push('');
  lines.push(`Mağaza: ${storeName} (${storeUrl})`);
  return lines.join('\n');
}
