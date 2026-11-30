import React from "react";

interface TopBarProps {
  onReset: () => void;
  hasContent: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({ onReset, hasContent }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-8">
        <a
          href="#top"
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 rounded"
        >
          Trợ lý Dược Lâm Sàng
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#tra-cuu"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu tương tác
          </a>
          <a
            href="#ca-lam-sang"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ca lâm sàng mẫu
          </a>
          <a
            href="#co-so-du-lieu"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Cơ sở dữ liệu
          </a>
          <a
            href="#phan-loai"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Phân loại mức độ
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasContent}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            Làm mới đơn thuốc
          </button>
        </div>
      </div>
    </header>
  );
};
