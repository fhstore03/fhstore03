import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'secondary';
  alwaysShowGuideTrigger?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'secondary',
  alwaysShowGuideTrigger = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
      return;
    }
    setShowGuide(true);
  };

  if (!isInstallable && !isIOS && !alwaysShowGuideTrigger) {
    return null;
  }

  const buttonClasses =
    variant === 'primary'
      ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-[#242E34] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#242E34] whitespace-nowrap shrink-0 min-h-[44px]'
      : 'inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCD6C8] bg-white px-4 py-2.5 text-sm font-medium text-[#111315] transition-colors hover:bg-[#F1EFEA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#242E34] whitespace-nowrap shrink-0 min-h-[44px]';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        {isIOS ? <Smartphone className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
        <span>{isInstallable ? 'Uygulama Olarak Yükle' : 'Ana Ekrana Ekle'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E4DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-guide-title" className="font-display text-xl font-medium text-[#111315]">
                  Telefonunuzun Ana Ekranına Ekleyin
                </h3>
                <p className="mt-1 text-sm text-[#5C5E62]">
                  Uygulama mağazası indirmesi olmadan vitrinimize tek dokunuşla erişin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5C5E62] hover:bg-[#F1EFEA] hover:text-[#111315]"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] p-4">
                <p className="text-sm font-semibold text-[#111315]">iPhone / iPad (Safari)</p>
                <ol className="mt-2 space-y-1.5 text-sm text-[#4A4C50]">
                  <li className="flex items-center gap-2">
                    <span className="font-semibold text-[#242E34]">1.</span>
                    <span>
                      Alt çubuktaki <Share className="mx-0.5 inline h-4 w-4 text-[#242E34]" aria-hidden="true" />{' '}
                      <strong>Paylaş</strong> simgesine dokunun.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-semibold text-[#242E34]">2.</span>
                    <span>
                      Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğine dokunun.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-semibold text-[#242E34]">3.</span>
                    <span>
                      Sağ üstten <strong>Ekle</strong> butonuna basın.
                    </span>
                  </li>
                </ol>
              </div>

              <div className="rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] p-4">
                <p className="text-sm font-semibold text-[#111315]">Android (Chrome)</p>
                <ol className="mt-2 space-y-1.5 text-sm text-[#4A4C50]">
                  <li>1. Sağ üstteki üç nokta (⋮) menüsüne dokunun.</li>
                  <li>
                    2. <strong>Ana ekrana ekle</strong> veya <strong>Uygulamayı yükle</strong> seçeneğini seçin.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full rounded-lg bg-[#242E34] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227]"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
};
