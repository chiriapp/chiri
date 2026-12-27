import type { ReactNode } from 'react';
import { Select } from '$components/Select';
import { useSettingsStore } from '$context/settingsContext';
import type { SubtaskDeletionBehavior } from '$types/settings/categories/safety';
import { pluralize } from '$utils/misc';

const RETENTION_OPTIONS = [7, 14, 30, 60, 90];

const Section = ({ children, title }: { children: ReactNode; title: string }) => (
  <div className="space-y-4">
    <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">{title}</h4>
    {children}
  </div>
);

const Card = ({ children }: { children: ReactNode }) => (
  <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
    {children}
  </div>
);

const RowDivider = () => <div className="border-surface-300 dark:border-surface-700 border-t" />;

const Label = ({ children }: { children: ReactNode }) => (
  <p className="text-surface-700 dark:text-surface-300 text-sm">{children}</p>
);

const Hint = ({ children }: { children: ReactNode }) => (
  <p className="text-surface-500 dark:text-surface-400 text-xs">{children}</p>
);

export const SafetySettings = () => {
  const {
    confirmBeforeMoveToRecentlyDeleted,
    setConfirmBeforeMoveToRecentlyDeleted,
    deleteSubtasksWithParent,
    setDeleteSubtasksWithParent,
    autoEmptyRecentlyDeleted,
    setAutoEmptyRecentlyDeleted,
    recentlyDeletedRetentionDays,
    setRecentlyDeletedRetentionDays,
  } = useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">Safety</h3>

      <Section title="Task deletion">
        <Card>
          <label className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <Label>Confirm before moving tasks to Recently Deleted</Label>
              <Hint>Ask before soft-deleting tasks</Hint>
            </div>
            <input
              type="checkbox"
              checked={confirmBeforeMoveToRecentlyDeleted}
              onChange={(event) => setConfirmBeforeMoveToRecentlyDeleted(event.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
          </label>

          <RowDivider />

          <div className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <Label>Tasks with subtasks</Label>
              <Hint>Choose what happens to subtasks when their parent is deleted</Hint>
            </div>
            <Select
              value={deleteSubtasksWithParent}
              onChange={(event) =>
                setDeleteSubtasksWithParent(event.target.value as SubtaskDeletionBehavior)
              }
              className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
            >
              <option value="delete">Delete subtasks</option>
              <option value="keep">Keep subtasks</option>
            </Select>
          </div>
        </Card>
      </Section>

      <Section title="Recently Deleted">
        <Card>
          <label className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <Label>Auto-empty Recently Deleted</Label>
              <Hint>Permanently delete old deleted tasks</Hint>
            </div>
            <input
              type="checkbox"
              checked={autoEmptyRecentlyDeleted}
              onChange={(event) => setAutoEmptyRecentlyDeleted(event.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
          </label>

          {autoEmptyRecentlyDeleted && (
            <div className="px-4 pb-4">
              <div className="border-surface-300 dark:border-surface-600 border-l-2 pl-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <Label>Recently Deleted retention</Label>
                    <Hint>Keep deleted tasks before permanent removal</Hint>
                  </div>
                  <Select
                    value={recentlyDeletedRetentionDays.toString()}
                    onChange={(event) =>
                      setRecentlyDeletedRetentionDays(Number(event.target.value))
                    }
                    className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
                  >
                    {RETENTION_OPTIONS.map((days) => (
                      <option key={days} value={days}>
                        {days} {pluralize(days, 'day')}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>
          )}
        </Card>
      </Section>
    </div>
  );
};
