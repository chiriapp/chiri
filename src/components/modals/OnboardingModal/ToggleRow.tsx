import type { ReactNode } from 'react';

interface ToggleRowProps {
  icon: ReactNode;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  nested?: boolean;
  onChange: (checked: boolean) => void;
}

export const ToggleRow = ({
  icon,
  label,
  description,
  checked,
  disabled = false,
  nested = false,
  onChange,
}: ToggleRowProps) => {
  return (
    <label
      className={`flex items-center gap-3 transition-colors ${nested ? '' : 'p-4'} ${
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      }`}
    >
      <span className="bg-surface-100 text-surface-700 dark:bg-surface-700 dark:text-surface-200 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-surface-700 dark:text-surface-300 block text-sm">{label}</span>
        <span className="text-surface-500 dark:text-surface-400 mt-0.5 block text-xs leading-4">
          {description}
        </span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      />
    </label>
  );
};
