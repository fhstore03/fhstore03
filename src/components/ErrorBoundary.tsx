import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F6F1] p-6">
          <div className="w-full max-w-md rounded-xl border border-[#E4DFD5] bg-white p-8 text-center">
            <h1 className="font-display text-2xl font-medium text-[#111315]">
              Bağlantı veya Yetki Hatası
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5C5E62]">
              Veritabanı ile iletişim sırasında bir sorun oluştu. Sayfayı yenileyerek tekrar deneyebilirsiniz.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-[#242E34] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227]"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
