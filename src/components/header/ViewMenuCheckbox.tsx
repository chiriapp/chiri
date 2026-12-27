export const ViewMenuCheckbox = ({
  label,
  checked,
  disabled,
  onClick,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <label
    className={`flex w-full items-center justify-between gap-2.5 rounded-sm py-1.5 text-sm ${
      disabled
        ? 'text-surface-500 dark:text-surface-500 cursor-not-allowed'
        : 'text-surface-700 hover:text-surface-900 dark:text-surface-300 dark:hover:text-surface-100 cursor-pointer'
    }`}
  >
    <span>{label}</span>
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={onClick}
      className="border-surface-300 focus-visible:ring-primary-ink dark:border-surface-600 shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-inset"
    />
  </label>
);
