import React, { useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export type PolicyKey = 'shipping' | 'warranty' | 'care';

interface PolicyModalProps {
  policy: PolicyKey | null;
  onClose: () => void;
}

const POLICY_ROUTES: Record<string, 'contact-us' | 'avian-care-and-dna' | 'food-and-nutrition'> = {
  contact: 'contact-us',
  dna: 'avian-care-and-dna',
  food: 'food-and-nutrition',
};

/**
 * Real, readable policy views for the footer promises instead of dead links.
 */
export const PolicyModal: React.FC<PolicyModalProps> = ({ policy, onClose }) => {
  const { lang, navigateTo } = useStore();
  const dict = t[lang];

  useEffect(() => {
    if (!policy) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [policy, onClose]);

  if (!policy) return null;

  const content = dict.policies[policy];

  const goToAction = () => {
    const route = POLICY_ROUTES[content.action] ?? 'contact-us';
    onClose();
    navigateTo(route);
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="policy-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="bg-surface-container-lowest w-full sm:max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/40 flex flex-col"
      >
        <div className="bg-primary text-on-primary px-6 py-4 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-secondary-fixed">
              <span className="material-symbols-outlined text-base">verified_user</span>
              {dict.footer.wildlifeLicense}
            </span>
            <h2 id="policy-modal-title" className="font-headline-sm text-lg font-bold">
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.actions.close}
            className="p-2 rounded-lg hover:bg-tertiary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto no-scrollbar">
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{content.intro}</p>

          <div className="space-y-4">
            {content.sections.map((section) => (
              <div
                key={section.title}
                className="flex items-start gap-3 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/20"
              >
                <span className="w-10 h-10 rounded-xl bg-primary text-secondary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">{section.icon}</span>
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-label-lg text-label-lg text-primary font-bold">{section.title}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {section.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-surface-container-high">
            <button
              type="button"
              onClick={goToAction}
              className="inline-flex items-center gap-2 bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold px-5 py-3 rounded-xl transition-colors"
            >
              <span className="material-symbols-outlined text-base">arrow_forward</span>
              <span>{content.cta}</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container text-primary font-label-sm text-label-sm font-bold">
              <span className="material-symbols-outlined text-base text-secondary">check_circle</span>
              {lang === 'ar' ? 'الوثائق متاحة عند الطلب' : 'Documents on request'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
