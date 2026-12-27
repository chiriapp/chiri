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
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 flex items-center justify-between rounded-lg border bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="bg-surface-100 dark:bg-surface-700 flex h-10 w-10 items-center justify-center rounded-lg">
            <span className="text-surface-900 dark:text-surface-100 text-lg font-semibold">
              {tasks.length}
            </span>
          </div>
          <div>
            <p className="text-surface-800 dark:text-surface-200 text-sm font-medium">
              {tasks.length === 1 ? '1 task' : `${tasks.length} tasks`} ready to import
            </p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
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
          <div className="text-surface-500 dark:text-surface-400 flex items-center gap-2 text-xs">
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
          <div className="bg-surface-200 dark:bg-surface-700 h-2 overflow-hidden rounded-full">
            <div
              className="bg-primary-500 h-full transition-all duration-300 ease-out"
              style={{ width: `${importProgress}%` }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        className="bg-surface-100 text-surface-700 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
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
