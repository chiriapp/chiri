import CalendarOff from 'lucide-react/icons/calendar-off';
import FolderSync from 'lucide-react/icons/folder-sync';
import AlertTriangle from 'lucide-react/icons/triangle-alert';
import { TaskEditorEmptyState } from '$components/taskEditor/TaskEditorEmptyState';
import { getIconByName } from '$constants/icons';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import type { Account } from '$types/account';
import type { Task } from '$types/task/model';

interface TaskEditorCalendarProps {
  task: Task;
  accounts: Account[];
  onOpenMoveCalendar: () => void;
  readOnly?: boolean;
}

export const TaskEditorCalendar = ({
  task,
  accounts,
  onOpenMoveCalendar,
  readOnly = false,
}: TaskEditorCalendarProps) => {
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const allCalendars = accounts.flatMap((account) =>
    account.calendars.map((cal) => ({
      ...cal,
      accountId: account.id,
      accountName: account.name,
    })),
  );

  const currentAccount = accounts.find((a) => a.id === task.accountId);
  const currentCalendar = currentAccount?.calendars.find((c) => c.id === task.calendarId);
  const accountLabel = currentAccount?.name ?? (task.accountId ? `Account ${task.accountId}` : '');
  const calendarLabel =
    currentCalendar?.displayName ?? (task.calendarId ? `Calendar ${task.calendarId}` : '');
  const CurrentCalendarIcon = getIconByName(currentCalendar?.icon || 'calendar');
  const currentCalendarColor = currentCalendar?.color
    ? resolveAccent(currentCalendar.color)
    : resolvedAccentColor;

  if (readOnly) {
    return (
      <div>
        <div
          id="task-calendar-label"
          className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium"
        >
          <FolderSync className="h-4 w-4" />
          Calendar
        </div>
        {accountLabel || calendarLabel ? (
          <div className="bg-surface-100 dark:bg-surface-800 flex w-full cursor-not-allowed items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-left text-sm">
            {currentCalendar?.emoji ? (
              <span
                className="shrink-0 text-lg leading-none opacity-60"
                style={{ color: currentCalendarColor }}
              >
                {currentCalendar.emoji}
              </span>
            ) : (
              <CurrentCalendarIcon
                className="h-5 w-5 shrink-0 opacity-60"
                style={{ color: currentCalendarColor }}
              />
            )}
            <span className="min-w-0 flex-1">
              <span className="text-surface-700 dark:text-surface-300 block truncate">
                {calendarLabel || accountLabel}
              </span>
              {calendarLabel && accountLabel && (
                <span className="text-surface-500 dark:text-surface-400 block truncate text-xs">
                  {accountLabel}
                </span>
              )}
            </span>
          </div>
        ) : (
          <TaskEditorEmptyState icon={<CalendarOff className="h-4 w-4 shrink-0" />}>
            No calendar
          </TaskEditorEmptyState>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium"
        id="task-calendar-label"
      >
        <FolderSync className="h-4 w-4" />
        Calendar
      </div>
      {allCalendars.length > 0 ? (
        <>
          <button
            id="task-calendar"
            type="button"
            onClick={onOpenMoveCalendar}
            aria-labelledby="task-calendar-label"
            className="bg-surface-100 hover:border-surface-300 focus:border-primary-ink dark:bg-surface-800 dark:focus:bg-surface-800 dark:hover:border-surface-500 flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-left text-sm transition-colors focus:bg-white focus:outline-hidden"
          >
            {currentCalendar?.emoji ? (
              <span
                className="shrink-0 text-lg leading-none"
                style={{ color: currentCalendarColor }}
              >
                {currentCalendar.emoji}
              </span>
            ) : (
              <CurrentCalendarIcon
                className="h-5 w-5 shrink-0"
                style={{ color: currentCalendarColor }}
              />
            )}
            <span className="min-w-0 flex-1">
              <span className="text-surface-700 dark:text-surface-300 block truncate">
                {calendarLabel || 'Select a calendar...'}
              </span>
              {accountLabel && (
                <span className="text-surface-500 dark:text-surface-400 block truncate text-xs">
                  {accountLabel}
                </span>
              )}
            </span>
          </button>
          {task.parentUid && (
            <div className="border-semantic-warning/30 bg-semantic-warning/10 text-surface-700 dark:text-surface-300 mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm">
              <AlertTriangle className="text-semantic-warning mt-0.5 size-4 shrink-0" />
              <span>Changing the calendar will convert this subtask to a regular task.</span>
            </div>
          )}
        </>
      ) : (
        <TaskEditorEmptyState
          icon={<CalendarOff className="h-4 w-4 shrink-0" />}
          title="Add a CalDAV account to assign tasks to calendars"
        >
          No calendars available
        </TaskEditorEmptyState>
      )}
    </div>
  );
};
