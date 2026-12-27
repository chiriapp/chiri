import Info from 'lucide-react/icons/info';
import { useSettingsStore } from '$context/settingsContext';
import { getRecentlyDeletedExpirationDate } from '$lib/task/deletion';
import type { Task } from '$types/task/model';
import { formatDate } from '$utils/date';

interface TaskEditorReadOnlyNoticeProps {
  task: Task;
}

export const TaskEditorReadOnlyNotice = ({ task }: TaskEditorReadOnlyNoticeProps) => {
  const { autoEmptyRecentlyDeleted, recentlyDeletedRetentionDays } = useSettingsStore();

  if (!task.deletedAt) {
    return null;
  }

  const expiresAt = getRecentlyDeletedExpirationDate(
    new Date(task.deletedAt),
    recentlyDeletedRetentionDays,
  );

  return (
    <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm">
      <Info className="text-semantic-info mt-0.5 size-4 shrink-0" />
      <p>
        {task.parentUid ? 'This subtask is read-only.' : 'This task is read-only.'} Restore it to
        make changes.
        {autoEmptyRecentlyDeleted
          ? ` It will be permanently deleted on ${formatDate(expiresAt, true)}.`
          : ' It will stay in Recently Deleted until you restore or permanently delete it.'}
      </p>
    </div>
  );
};
