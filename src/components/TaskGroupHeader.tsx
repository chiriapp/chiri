import CalendarSearch from 'lucide-react/icons/calendar-search';
import ChevronDown from 'lucide-react/icons/chevron-down';
import type { MouseEvent } from 'react';
import { Tooltip } from '$components/Tooltip';
import { useSetActiveAccount, useSetActiveCalendar } from '$hooks/queries/useUIState';
import type { VisibleTaskGroup } from '$hooks/queries/useVisibleTasks';
import { pluralize } from '$utils/misc';

interface TaskGroupHeaderProps {
  group: VisibleTaskGroup;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
}

export const TaskGroupHeader = ({
  group,
  isCollapsed,
  onToggleCollapsed,
}: TaskGroupHeaderProps) => {
  const setActiveAccountMutation = useSetActiveAccount();
  const setActiveCalendarMutation = useSetActiveCalendar();
  const taskCount = group.tasks.length;
  const calendarId = group.key.startsWith('calendar:')
    ? group.key.slice('calendar:'.length)
    : undefined;
  const calendarTask = calendarId
    ? group.tasks.find((task) => task.calendarId === calendarId)
    : undefined;

  const handleCalendarFilterClick = (event: MouseEvent) => {
    event.stopPropagation();
    if (!calendarId || calendarId === 'unknown' || !calendarTask) return;
    setActiveAccountMutation.mutate(calendarTask.accountId);
    setActiveCalendarMutation.mutate(calendarId);
  };

  return (
    <div className="group flex w-full items-center gap-1 rounded pb-1">
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!isCollapsed}
        className="hover:text-surface-900 focus-visible:ring-primary-ink dark:hover:text-surface-100 flex min-w-0 flex-1 items-center gap-2 rounded px-1 text-left outline-hidden focus-visible:ring-2"
      >
        <ChevronDown
          className={`text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0 transition-transform ${isCollapsed ? '-rotate-90' : ''}`}
        />
        <span className="text-surface-600 dark:text-surface-400 truncate text-sm font-medium">
          {group.label}
        </span>
        <span className="text-surface-500 dark:text-surface-500 shrink-0 text-xs">
          {taskCount} {pluralize(taskCount, 'task')}
        </span>
      </button>
      {calendarId && calendarId !== 'unknown' && calendarTask && (
        <Tooltip content="Go to this calendar" position="top" allowInModal>
          <button
            type="button"
            onClick={handleCalendarFilterClick}
            aria-label={`Go to ${group.label}`}
            className="text-surface-500 hover:bg-surface-100 hover:text-surface-700 focus-visible:ring-primary-ink dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-200 flex size-7 shrink-0 items-center justify-center rounded opacity-0 outline-hidden transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-inset"
          >
            <CalendarSearch className="h-3.5 w-3.5" />
          </button>
        </Tooltip>
      )}
    </div>
  );
};
