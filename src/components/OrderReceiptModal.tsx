import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Pencil, Printer, Receipt, X } from 'lucide-react';
import { BRAND_LOGO_PATH } from '../data/defaultCatalog';
import { OrderReceiptData, StoreConfig } from '../types';
import { formatTRY, normalizeWhatsAppNumber } from '../utils/orderLinks';
import { buildReceiptPlainText, formatChannelLabel } from '../utils/receiptUtils';
import { getShareableStoreUrl } from '../utils/shareUtils';

interface OrderReceiptModalProps {
  receipt: OrderReceiptData | null;
  storeConfig: StoreConfig;
  onClose: () => void;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({
  receipt,
  storeConfig,
  onClose,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [editingCustomer, setEditingCustomer] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!receipt) return;
    setCustomerName(receipt.customerName || '');
    setCustomerPhone(receipt.customerPhone || '');
    setCustomerNote(receipt.customerNote || '');
    setEditingCustomer(false);
    setCopied(false);
  }, [receipt]);

  if (!receipt) return null;

  const liveReceipt: OrderReceiptData = {
    ...receipt,
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    customerNote: customerNote.trim(),
  };

  const storeUrl = getShareableStoreUrl();
  const whatsappClean = normalizeWhatsAppNumber(storeConfig.whatsappNumber);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = async () => {
    const text = buildReceiptPlainText(liveReceipt, storeConfig.storeName, storeUrl);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = () => {
    const width = 920;
    const itemLines = liveReceipt.items.map((item) => {
      const label = item.variant ? `${item.title} (${item.variant})` : item.title;
      return { item, label };
    });

    const canvas = document.createElement('canvas');
    const measureCtx = canvas.getContext('2d');
    if (!measureCtx) return;

    measureCtx.font = '600 22px system-ui, -apple-system, sans-serif';
    const wrappedPerItem = itemLines.map(({ item, label }) => ({
      item,
      lines: wrapCanvasText(measureCtx, label, 470),
    }));

    const itemsSectionHeight = wrappedPerItem.reduce(
      (sum, entry) => sum + Math.max(46, entry.lines.length * 28 + 20),
      0
    );

    const hasCustomer = Boolean(
      liveReceipt.customerName || liveReceipt.customerPhone || liveReceipt.customerNote
    );
    const height = 430 + (hasCustomer ? 120 : 60) + itemsSectionHeight + 170;

    const dpr = 2;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Paper canvas background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Outer subtle border
    ctx.strokeStyle = '#E4DFD5';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    // Header dark slate banner
    ctx.fillStyle = '#242E34';
    ctx.fillRect(24, 24, width - 48, 132);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText(storeConfig.storeName, 56, 78);

    ctx.fillStyle = '#D99B78';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('SİPARİŞ BİLGİ FİŞİ / TESLİMAT BELGESİ', 56, 114);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px monospace';
    ctx.fillText(liveReceipt.receiptNo, width - 56, 76);
    ctx.fillStyle = '#E4DFD5';
    ctx.font = '500 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(liveReceipt.createdAtText, width - 56, 108);
    ctx.textAlign = 'left';

    // Channel & Status strip
    let y = 194;
    ctx.fillStyle = '#F8F6F1';
    ctx.fillRect(56, y - 24, width - 112, 54);
    ctx.fillStyle = '#555D63';
    ctx.font = '600 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Kanal: ${formatChannelLabel(liveReceipt.channel)}`, 74, y + 8);
    ctx.textAlign = 'right';
    ctx.fillText(`Durum: ${liveReceipt.statusText}`, width - 74, y + 8);
    ctx.textAlign = 'left';

    y += 60;

    // Customer block
    if (hasCustomer) {
      ctx.fillStyle = '#242E34';
      ctx.font = '700 17px system-ui, -apple-system, sans-serif';
      ctx.fillText('ALICI / MÜŞTERİ BİLGİLERİ', 56, y);
      y += 26;
      ctx.fillStyle = '#4A4C50';
      ctx.font = '500 17px system-ui, -apple-system, sans-serif';
      if (liveReceipt.customerName) {
        ctx.fillText(`Ad Soyad: ${liveReceipt.customerName}`, 56, y);
        y += 24;
      }
      if (liveReceipt.customerPhone) {
        ctx.fillText(`Telefon: ${liveReceipt.customerPhone}`, 56, y);
        y += 24;
      }
      if (liveReceipt.customerNote) {
        ctx.fillText(`Teslimat / Not: ${liveReceipt.customerNote}`, 56, y);
        y += 24;
      }
      y += 20;
    } else {
      ctx.fillStyle = '#555D63';
      ctx.font = '500 16px system-ui, -apple-system, sans-serif';
      ctx.fillText('Müşteri: Web Vitrin Siparişi', 56, y);
      y += 38;
    }

    // Table header
    ctx.strokeStyle = '#DCD6C8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.lineTo(width - 56, y);
    ctx.stroke();

    y += 28;
    ctx.fillStyle = '#555D63';
    ctx.font = '700 15px system-ui, -apple-system, sans-serif';
    ctx.fillText('ÜRÜN', 56, y);
    ctx.textAlign = 'right';
    ctx.fillText('ADET', 625, y);
    ctx.fillText('BİRİM', 745, y);
    ctx.fillText('TUTAR', width - 56, y);
    ctx.textAlign = 'left';

    y += 14;
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.lineTo(width - 56, y);
    ctx.stroke();

    y += 32;
    for (const entry of wrappedPerItem) {
      ctx.fillStyle = '#111315';
      ctx.font = '600 20px system-ui, -apple-system, sans-serif';
      entry.lines.forEach((line, idx) => {
        ctx.fillText(line, 56, y + idx * 28);
      });

      ctx.textAlign = 'right';
      ctx.font = '500 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${entry.item.quantity}`, 625, y);
      ctx.fillText(formatTRY(entry.item.unitPrice), 745, y);
      ctx.font = '700 19px system-ui, -apple-system, sans-serif';
      ctx.fillText(formatTRY(entry.item.lineTotal), width - 56, y);
      ctx.textAlign = 'left';

      const rowHeight = Math.max(44, entry.lines.length * 28 + 18);
      y += rowHeight;
      ctx.strokeStyle = '#F0ECE2';
      ctx.beginPath();
      ctx.moveTo(56, y - 14);
      ctx.lineTo(width - 56, y - 14);
      ctx.stroke();
    }

    y += 16;

    if (liveReceipt.discountApplied > 0) {
      ctx.fillStyle = '#555D63';
      ctx.font = '500 18px system-ui, -apple-system, sans-serif';
      ctx.fillText('Ara Toplam', 56, y);
      ctx.textAlign = 'right';
      ctx.fillText(formatTRY(liveReceipt.subtotal), width - 56, y);
      ctx.textAlign = 'left';
      y += 28;

      ctx.fillStyle = '#166534';
      ctx.fillText('Uygulanan İndirim', 56, y);
      ctx.textAlign = 'right';
      ctx.fillText(`-${formatTRY(liveReceipt.discountApplied)}`, width - 56, y);
      ctx.textAlign = 'left';
      y += 34;
    }

    // Grand total box
    ctx.fillStyle = '#F8F6F1';
    ctx.fillRect(56, y - 24, width - 112, 58);
    ctx.fillStyle = '#242E34';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.fillText('GENEL TOPLAM', 74, y + 12);
    ctx.textAlign = 'right';
    ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(formatTRY(liveReceipt.totalAmount), width - 74, y + 14);
    ctx.textAlign = 'left';

    y += 74;
    ctx.fillStyle = '#555D63';
    ctx.font = '500 14px system-ui, -apple-system, sans-serif';
    ctx.fillText('Bizi tercih ettiğiniz için teşekkür ederiz · Evine ve Hayatına Değer Kat', 56, y);
    y += 24;
    ctx.fillStyle = '#8C8980';
    ctx.font = '400 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      'Bu belge sipariş özeti ve teslimat bilgilendirme fişidir; resmi e-Arşiv / e-Fatura yerine geçmez.',
      56,
      y
    );

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${liveReceipt.receiptNo}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-3 sm:p-5 overflow-y-auto print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E4DFD5] bg-[#F8F6F1] shadow-2xl print:border-0 print:bg-white print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar (hidden when printing) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DFD5] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#242E34]" aria-hidden="true" />
            <h2 id="receipt-modal-title" className="text-sm font-semibold text-[#242E34]">
              Sipariş Bilgi Fişi / Belgesi
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditingCustomer((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3 py-1.5 text-xs font-medium text-[#242E34] hover:bg-[#F8F6F1]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingCustomer ? 'Düzenlemeyi Gizle' : 'Müşteri Bilgisi Ekle'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#555D63] hover:bg-[#F1EFEA] hover:text-[#242E34]"
              aria-label="Fiş penceresini kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional inline customer editor for receipt personalization */}
        {editingCustomer && (
          <div className="print:hidden border-b border-[#E4DFD5] bg-white px-5 py-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-medium text-[#555D63]">Ad Soyad / Ünvan</label>
                <input
                  type="text"
                  maxLength={80}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Örn. Ayşe Yılmaz"
                  className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-2.5 py-1.5 text-xs focus:border-[#242E34] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#555D63]">Telefon</label>
                <input
                  type="tel"
                  maxLength={30}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-2.5 py-1.5 text-xs focus:border-[#242E34] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#555D63]">Teslimat Adresi / Not</label>
                <input
                  type="text"
                  maxLength={160}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Şehir, ilçe veya fatura notu"
                  className="mt-1 w-full rounded-lg border border-[#DCD6C8] px-2.5 py-1.5 text-xs focus:border-[#242E34] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Printable Document Body */}
        <div className="p-4 sm:p-6 print:p-0">
          <div
            id="printable-order-receipt"
            className="overflow-hidden rounded-xl border border-[#DCD6C8] bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none"
          >
            {/* Brand Document Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#242E34] px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <img
                  src={BRAND_LOGO_PATH}
                  alt={storeConfig.storeName}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-lg border border-white/20 object-cover"
                />
                <div>
                  <h3 className="font-display text-xl font-semibold leading-tight">
                    {storeConfig.storeName}
                  </h3>
                  <p className="text-[11px] font-medium tracking-wide text-[#D99B78]">
                    SİPARİŞ BİLGİ FİŞİ · TESLİMAT BELGESİ
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-mono text-sm font-semibold tabular-nums">
                  {liveReceipt.receiptNo}
                </p>
                <p className="mt-0.5 text-xs text-white/80 tabular-nums">
                  {liveReceipt.createdAtText}
                </p>
              </div>
            </div>

            <div className="space-y-5 p-6">
              {/* Seller & Buyer Details */}
              <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#ECE8DE] bg-[#FCFBF8] p-4 text-xs sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="font-semibold text-[#242E34]">Mağaza / Satıcı</p>
                  <p className="text-[#555D63]">{storeConfig.storeName}</p>
                  {whatsappClean && (
                    <p className="text-[#555D63] tabular-nums">WhatsApp: +{whatsappClean}</p>
                  )}
                  <p>
                    <a
                      href={storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#242E34] underline underline-offset-2 print:no-underline"
                    >
                      {storeConfig.storeName} Online Mağaza
                    </a>
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="font-semibold text-[#242E34]">Alıcı &amp; Sipariş Kanalı</p>
                  <p className="text-[#555D63]">
                    Müşteri:{' '}
                    <span className="font-medium text-[#242E34]">
                      {liveReceipt.customerName || 'Web Vitrin Müşterisi'}
                    </span>
                  </p>
                  {liveReceipt.customerPhone && (
                    <p className="text-[#555D63] tabular-nums">Tel: {liveReceipt.customerPhone}</p>
                  )}
                  {liveReceipt.customerNote && (
                    <p className="text-[#555D63]">Adres / Not: {liveReceipt.customerNote}</p>
                  )}
                  <p className="text-[#555D63]">
                    Kanal: <span className="font-medium text-[#242E34]">{formatChannelLabel(liveReceipt.channel)}</span>
                    {' · '}
                    <span>{liveReceipt.statusText}</span>
                  </p>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DCD6C8] text-[#555D63]">
                      <th className="py-2.5 pr-3 font-semibold">Ürün / Açıklama</th>
                      <th className="px-2 py-2.5 text-right font-semibold">Adet</th>
                      <th className="px-2 py-2.5 text-right font-semibold">Birim</th>
                      <th className="py-2.5 pl-2 text-right font-semibold">Tutar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE2]">
                    {liveReceipt.items.map((item, idx) => (
                      <tr key={`${item.title}_${idx}`}>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-[#242E34]">{item.title}</p>
                          {item.variant && item.variant !== 'Standart' && (
                            <p className="mt-0.5 text-[11px] text-[#555D63]">{item.variant}</p>
                          )}
                        </td>
                        <td className="px-2 py-3 text-right tabular-nums text-[#242E34]">
                          {item.quantity}
                        </td>
                        <td className="px-2 py-3 text-right tabular-nums text-[#555D63]">
                          {formatTRY(item.unitPrice)}
                        </td>
                        <td className="py-3 pl-2 text-right font-semibold tabular-nums text-[#242E34]">
                          {formatTRY(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="border-t border-[#DCD6C8] pt-4">
                <div className="ml-auto max-w-xs space-y-2 text-xs">
                  {liveReceipt.discountApplied > 0 && (
                    <>
                      <div className="flex items-center justify-between text-[#555D63]">
                        <span>Ara Toplam</span>
                        <span className="tabular-nums">{formatTRY(liveReceipt.subtotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-[#166534]">
                        <span>Uygulanan İndirim</span>
                        <span className="tabular-nums">-{formatTRY(liveReceipt.discountApplied)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3.5 py-2.5 text-sm font-bold text-[#242E34]">
                    <span>Genel Toplam</span>
                    <span className="tabular-nums">{formatTRY(liveReceipt.totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#ECE8DE] pt-4 text-[11px] leading-relaxed text-[#555D63]">
                <p className="font-medium text-[#242E34]">
                  Bizi tercih ettiğiniz için teşekkür ederiz · Evine ve Hayatına Değer Kat
                </p>
                <p className="mt-0.5 text-[#8C8980]">
                  Bu belge {storeConfig.storeName} sipariş özeti ve teslimat bilgilendirme fişidir; resmi e-Arşiv veya e-Fatura yerine geçmez.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions (hidden when printing) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E4DFD5] bg-white px-5 py-4">
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] hover:bg-[#F8F6F1]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                <span>Özet Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Özeti Kopyala</span>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-[#F8F6F1] px-4 py-2 text-xs font-semibold text-[#242E34] hover:bg-[#EFECE4]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fişi İndir (PNG)</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#242E34] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A2227]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Yazdır / PDF Kaydet</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
