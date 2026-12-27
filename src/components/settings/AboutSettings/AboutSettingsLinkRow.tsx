import ChevronRight from 'lucide-react/icons/chevron-right';
import ExternalLink from 'lucide-react/icons/external-link';
import type { ReactNode } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';

interface AboutSettingsLinkRowProps {
  icon: ReactNode;
  label: string;
  description?: string;
  loading?: boolean;
  /** 'internal' shows a chevron (in-app navigation); 'external' shows a persistent ExternalLink */
  variant?: 'internal' | 'external';
  onClick: () => void;
}

export const AboutSettingsLinkRow = ({
  icon,
  label,
  description,
  loading,
  variant = 'external',
  onClick,
}: AboutSettingsLinkRowProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="group hover:bg-surface-100 focus-visible:ring-primary-ink dark:hover:bg-surface-700/60 flex w-full items-center gap-3 px-4 py-3 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
  >
    <span className="text-surface-500 dark:text-surface-500 shrink-0">{icon}</span>

    <div className="min-w-0 flex-1">
      <p className="text-surface-800 dark:text-surface-200 text-sm">{label}</p>
      {description && (
        <p className="text-surface-500 dark:text-surface-400 mt-0.5 text-xs">{description}</p>
      )}
    </div>

    {loading ? (
      <LoadingSpinner className="text-surface-500 dark:text-surface-500 h-3.5 w-3.5" />
    ) : variant === 'internal' ? (
      <ChevronRight className="text-surface-500 group-hover:text-surface-600 dark:text-surface-500 dark:group-hover:text-surface-300 h-5 w-5 shrink-0 transition-colors" />
    ) : (
      <ExternalLink className="text-surface-500 dark:text-surface-500 h-4 w-4 shrink-0" />
    )}
  </button>
);
