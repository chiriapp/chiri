import type { ReactNode } from 'react';

interface ActionCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onClick: () => void;
  selected?: boolean;
  variant?: 'primary' | 'secondary';
}

export const ActionCard = ({
  icon,
  title,
  description,
  actionLabel,
  onClick,
  selected = false,
  variant = 'secondary',
}: ActionCardProps) => {
  const isPrimary = variant === 'primary' || selected;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group focus-visible:ring-primary-ink flex min-h-48 flex-col rounded-lg border p-4 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset ${
        isPrimary
          ? 'border-primary-ink bg-primary-500/10 hover:bg-primary-500/15 dark:bg-primary-500/15'
          : 'border-surface-300 hover:bg-surface-50 dark:border-surface-700 dark:bg-surface-800 dark:hover:bg-surface-700/60 bg-white'
      }`}
    >
      <div
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${
          isPrimary
            ? 'bg-primary-500 text-primary-contrast'
            : 'bg-surface-100 text-surface-700 dark:bg-surface-700 dark:text-surface-200'
        }`}
      >
        {icon}
      </div>

      <span className="text-surface-900 dark:text-surface-100 text-base font-semibold">
        {title}
      </span>
      <span className="text-surface-500 dark:text-surface-400 mt-2 text-sm leading-5">
        {description}
      </span>
      {actionLabel && (
        <span
          className={`mt-auto pt-4 text-sm font-medium ${
            isPrimary
              ? 'text-primary-ink dark:text-primary-300'
              : 'text-surface-700 dark:text-surface-300'
          }`}
        >
          {actionLabel}
        </span>
      )}
    </button>
  );
};
