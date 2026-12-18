import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Send, Share2, X } from 'lucide-react';
import { BRAND_LOGO_PATH } from '../data/defaultCatalog';
import { WhatsAppIcon } from './ChannelIcons';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeName: string;
  heading?: string;
  shareText: string;
  shareUrl: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  storeName,
  heading = 'Mağazayı Arkadaşına Öner',
  shareText,
  shareUrl,
}) => {
  const [copied, setCopied] = useState(false);
  const [nativeError, setNativeError] = useState('');

  if (!isOpen) return null;

  const cleanTagline = shareText.startsWith(storeName)
    ? shareText.slice(storeName.length).replace(/^[\s—·-]+/, '').trim()
    : shareText;
  const fullMessage = cleanTagline
    ? `*${storeName}*\n${cleanTagline}\n${shareUrl}`
    : `*${storeName}*\n${shareUrl}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
  const telegramShareHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(cleanTagline ? `${storeName} · ${cleanTagline}` : storeName)}`;
  const mailShareHref = `mailto:?subject=${encodeURIComponent(`${storeName} — Tavsiye`)}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`;

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    const textToCopy = `${storeName} — ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = textToCopy;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    setNativeError('');
    try {
      await navigator.share({
        title: storeName,
        text: shareText,
        url: shareUrl,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setNativeError('Tarayıcı paylaşım penceresi açılamadı; aşağıdan bağlantı veya WhatsApp seçebilirsiniz.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="share-modal-title"
              className="font-display text-xl font-medium text-[#242E34]"
            >
              {heading}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#555D63]">
              Beğendiğiniz mağazayı veya ürünü tek dokunuşla arkadaşlarınıza gönderebilirsiniz.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#555D63] hover:bg-[#F8F6F1] hover:text-[#242E34]"
            aria-label="Paylaşım penceresini kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] p-3.5">
          <p className="text-[11px] font-semibold text-[#555D63]">Mağaza Bağlantısı</p>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-[#DCD6C8] bg-white px-3 py-2.5">
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 flex-1 items-center gap-2.5 group"
            >
              <img
                src={BRAND_LOGO_PATH}
                alt={storeName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 shrink-0 rounded-md border border-[#E4DFD5] object-cover"
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1 truncate text-xs font-semibold text-[#242E34] group-hover:underline underline-offset-2">
                  <span className="truncate">{storeName}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 text-[#8C8980]" aria-hidden="true" />
                </p>
                <p className="truncate text-[11px] text-[#555D63]">Resmi Online Vitrin Bağlantısı</p>
              </div>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-[#242E34] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A2227]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kopyala</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#25D366]/40 bg-[#F0FDF4] px-3.5 py-2 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>WhatsApp’ta Paylaş</span>
          </a>

          <a
            href={telegramShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
          >
            <Send className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
            <span>Telegram’da Paylaş</span>
          </a>

          <a
            href={mailShareHref}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#555D63]" aria-hidden="true" />
            <span>E-posta ile Gönder</span>
          </a>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#242E34] transition-colors hover:bg-[#F8F6F1]"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0 text-[#A8623B]" aria-hidden="true" />
              <span>Cihazdan Paylaş</span>
            </button>
          )}
        </div>

        {nativeError && (
          <p className="mt-3 text-xs text-[#991B1B]">{nativeError}</p>
        )}
      </div>
    </div>
  );
};
