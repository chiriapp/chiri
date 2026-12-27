import Info from 'lucide-react/icons/info';
import { useSettingsStore } from '$context/settingsContext';
import { pluralize } from '$utils/misc';

export const RecentlyDeletedNoticeBanner = () => {
  const { autoEmptyRecentlyDeleted, recentlyDeletedRetentionDays } = useSettingsStore();

  return (
    <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm">
      <Info className="text-semantic-info mt-0.5 size-4 shrink-0" />
      <p>
        {autoEmptyRecentlyDeleted
          ? `Tasks in Recently Deleted are permanently deleted after ${recentlyDeletedRetentionDays} ${pluralize(recentlyDeletedRetentionDays, 'day')}.`
          : 'Tasks in Recently Deleted stay here until you restore or permanently delete them.'}
      </p>
    </div>
  );
};
