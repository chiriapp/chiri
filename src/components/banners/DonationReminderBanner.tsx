import { openUrl } from '@tauri-apps/plugin-opener';
import Heart from 'lucide-react/icons/heart';
import X from 'lucide-react/icons/x';
import { DONATION_URL } from '$lib/donation';

interface DonationReminderBannerProps {
  onDismiss: () => void;
}

export const DonationReminderBanner = ({ onDismiss }: DonationReminderBannerProps) => {
  const handleDonate = () => {
    void openUrl(DONATION_URL);
    onDismiss();
  };

  return (
    <div className="border-surface-300 bg-surface-100 text-surface-700 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-300 mx-4 mt-4 flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm">
      <Heart className="text-primary-ink size-4 shrink-0" />
      <p className="min-w-0 flex-1">
        Chiri is free to use. If you find it useful, please consider donating!
      </p>
      <button
        type="button"
        onClick={handleDonate}
        className="font-xl text-primary-ink hover:bg-surface-200 focus-visible:ring-primary-ink dark:hover:bg-surface-700 shrink-0 rounded-md px-2 py-1 text-xs outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
      >
        Donate
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss donation reminder"
        title="Don't show again"
        className="text-surface-500 hover:bg-surface-200 hover:text-surface-700 focus-visible:ring-primary-ink dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-300 -m-1 shrink-0 rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
