import React from 'react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === 'error'
            ? 'bg-error text-on-error'
            : toast.tone === 'info'
            ? 'bg-inverse-surface text-inverse-on-surface'
            : 'bg-primary text-on-primary border border-secondary/40';

        const iconName =
          toast.tone === 'error'
            ? 'error'
            : toast.tone === 'info'
            ? 'info'
            : 'check_circle';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 ${toneClasses}`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-xl text-secondary-fixed shrink-0">
                {iconName}
              </span>
              <span className="font-label-md text-label-md font-semibold leading-snug">
                {toast.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق الإشعار"
              className="opacity-70 hover:opacity-100 transition-opacity shrink-0"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
