import BellOff from 'lucide-react/icons/bell-off';
import X from 'lucide-react/icons/x';
import { Fragment, type ReactNode } from 'react';
import { TaskItemBadge } from '$components/taskItem/badges/TaskItemBadge';
import { TaskItemCalendarBadge } from '$components/taskItem/badges/TaskItemCalendarBadge';
import { TaskItemDueDateBadge } from '$components/taskItem/badges/TaskItemDueDateBadge';
import { TaskItemInProgressBadge } from '$components/taskItem/badges/TaskItemInProgressBadge';
import { TaskItemRepeatBadge } from '$components/taskItem/badges/TaskItemRepeatBadge';
import { TaskItemStartDateBadge } from '$components/taskItem/badges/TaskItemStartDateBadge';
import { TaskItemSubtaskBadge } from '$components/taskItem/badges/TaskItemSubtaskBadge';
import { TaskItemTagBadge } from '$components/taskItem/badges/TaskItemTagBadge';
import { TaskItemURLBadge } from '$components/taskItem/badges/TaskItemURLBadge';
import { TaskItemCheckbox } from '$components/taskItem/TaskItemCheckbox';
import { TaskItemTitle } from '$components/taskItem/TaskItemTitle';
import { useSettingsStore } from '$context/settingsContext';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import type { Calendar } from '$types/calendar';
import type { TaskBadgeKey } from '$types/settings/categories/editor';
import type { Tag } from '$types/tag';
import { getContrastTextColor } from '$utils/color';
import { formatStartDate, formatTime } from '$utils/date';

const PREVIEW_TAG: Tag = {
  id: 'preview-tag',
  name: 'Home',
  color: '#3b82f6',
  icon: 'tag',
  sortOrder: 0,
};

const PREVIEW_CALENDAR: Calendar = {
  id: 'preview-calendar',
  displayName: 'Personal',
  url: '',
  color: '#22c55e',
  accountId: 'preview',
  sortOrder: 0,
};

export const BadgesSettingsPreview = () => {
  const {
    taskBadgeVisibility,
    taskBadgeOrder,
    showTaskDescriptions,
    useAccentColorForCheckboxes,
    dateFormat,
  } = useSettingsStore();
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 0);
  const snoozeUntil = new Date(now);
  snoozeUntil.setHours(14, 30, 0, 0);

  const badgeRenderers: Record<TaskBadgeKey, () => ReactNode> = {
    startDate: () => <TaskItemStartDateBadge startDateDisplay={formatStartDate(tomorrow)} />,
    dueDate: () => <TaskItemDueDateBadge dueDate={endOfToday} />,
    tags: () => <TaskItemTagBadge tag={PREVIEW_TAG} onTagClick={() => {}} />,
    calendar: () => (
      <TaskItemCalendarBadge
        calendar={PREVIEW_CALENDAR}
        calendarColor={resolveAccent(PREVIEW_CALENDAR.color ?? resolvedAccentColor)}
        onCalendarClick={() => {}}
      />
    ),
    url: () => <TaskItemURLBadge url="https://example.com" />,
    status: () => <TaskItemInProgressBadge percentComplete={50} />,
    snooze: () => (
      <TaskItemBadge tone="info">
        <BellOff className="h-3 w-3" />
        Snoozed until {formatTime(snoozeUntil)}
        <X className="ml-0.5 h-3 w-3" />
      </TaskItemBadge>
    ),
    repeat: () => <TaskItemRepeatBadge rrule="FREQ=WEEKLY" dateFormat={dateFormat} />,
    subtasks: () => (
      <TaskItemSubtaskBadge
        completed={2}
        total={5}
        isCollapsed={false}
        onToggleCollapsed={() => {}}
      />
    ),
  };

  const hasAnyVisible = taskBadgeOrder.some((key) => taskBadgeVisibility[key]);

  const visibleBadges = taskBadgeOrder.map((key) =>
    taskBadgeVisibility[key] ? <Fragment key={key}>{badgeRenderers[key]()}</Fragment> : null,
  );

  return (
    <div
      inert
      aria-hidden="true"
      className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800"
    >
      <div className="bg-surface-50 px-4 py-2 font-medium text-surface-600 text-xs dark:bg-surface-900/40 dark:text-surface-400">
        Preview
      </div>
      <div className="flex items-start gap-3 p-4">
        <div className="shrink-0">
          <TaskItemCheckbox
            status="needs-action"
            flashComplete={false}
            checkmarkColor={getContrastTextColor(resolvedAccentColor)}
            useAccentColor={useAccentColorForCheckboxes}
            onClick={() => {}}
          />
        </div>

        <div className="min-w-0 flex-1">
          <TaskItemTitle
            title="Plan weekend errands"
            status="needs-action"
            isUnstarted={false}
            className="min-w-0 flex-1 font-medium text-sm leading-5"
          />
          {showTaskDescriptions && (
            <div className="mt-1 line-clamp-1 text-surface-500 text-xs dark:text-surface-400">
              Groceries, pharmacy, and library pickup
            </div>
          )}
          {hasAnyVisible && (
            <div className="mt-2 flex flex-wrap items-center gap-2">{visibleBadges}</div>
          )}
        </div>
      </div>
    </div>
  );
};
