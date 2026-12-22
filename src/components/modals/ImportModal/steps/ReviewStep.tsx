import Eye from 'lucide-react/icons/eye';
import { useState } from 'react';
import { ImportPreviewModal } from '$components/modals/ImportModal/ImportPreviewModal';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import type { Calendar } from '$types/calendar';
import type { ParsedTaskWithStatus } from '$types/task/import';

interface ReviewStepProps {
  tasks: ParsedTaskWithStatus[];
  selectedCalendar: Calendar | undefined;
  isImporting: boolean;
  importProgress: number;
}

export const ReviewStep = ({
  tasks,
  selectedCalendar,
  isImporting,
  importProgress,
}: ReviewStepProps) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const selectedCalendarColor = selectedCalendar?.color
    ? resolveAccent(selectedCalendar.color)
    : resolvedAccentColor;
  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-surface-300 bg-white p-4 dark:border-surface-700 dark:bg-surface-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-100 dark:bg-surface-700">
            <span className="font-semibold text-lg text-surface-900 dark:text-surface-100">
              {tasks.length}
            </span>
          </div>
          <div>
            <p className="font-medium text-sm text-surface-800 dark:text-surface-200">
              {tasks.length === 1 ? '1 task' : `${tasks.length} tasks`} ready to import
            </p>
            <p className="text-surface-500 text-xs dark:text-surface-400">
              {completedTasks.length > 0 && (
                <span>
                  {completedTasks.length} completed, {pendingTasks.length} pending
                </span>
              )}
              {completedTasks.length === 0 && <span>All pending</span>}
            </p>
          </div>
        </div>

        {selectedCalendar && (
          <div className="flex items-center gap-2 text-surface-500 text-xs dark:text-surface-400">
            <div
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: selectedCalendarColor }}
            />
            <span className="hidden sm:inline">{selectedCalendar.displayName}</span>
          </div>
        )}
      </div>

      {isImporting && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-surface-600 dark:text-surface-400">Importing...</span>
            <span className="text-surface-500 dark:text-surface-400">
              {Math.round(importProgress)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-200 dark:bg-surface-700">
            <div
              className="h-full bg-primary-500 transition-all duration-300 ease-out"
              style={{ width: `${importProgress}%` }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-surface-100 px-3 py-1.5 text-sm text-surface-700 outline-hidden transition-colors hover:bg-surface-200 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600"
      >
        <Eye className="h-4 w-4" />
        Preview tasks
      </button>

      <ImportPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        tasks={tasks}
        selectedCalendar={selectedCalendar}
      />
    </div>
  );
};
