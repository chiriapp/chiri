import { Fragment, type MouseEvent, type ReactNode, useSyncExternalStore } from 'react';
import { TaskItemCalendarBadge } from '$components/taskItem/badges/TaskItemCalendarBadge';
import { TaskItemDueDateBadge } from '$components/taskItem/badges/TaskItemDueDateBadge';
import { TaskItemHiddenSubtasksBadge } from '$components/taskItem/badges/TaskItemHiddenSubtasksBadge';
import { TaskItemInProgressBadge } from '$components/taskItem/badges/TaskItemInProgressBadge';
import { TaskItemRepeatBadge } from '$components/taskItem/badges/TaskItemRepeatBadge';
import { TaskItemSnoozedBadge } from '$components/taskItem/badges/TaskItemSnoozedBadge';
import { TaskItemStartDateBadge } from '$components/taskItem/badges/TaskItemStartDateBadge';
import { TaskItemSubtaskBadge } from '$components/taskItem/badges/TaskItemSubtaskBadge';
import { TaskItemTagBadge } from '$components/taskItem/badges/TaskItemTagBadge';
import { TaskItemURLBadge } from '$components/taskItem/badges/TaskItemURLBadge';
import { useSettingsStore } from '$context/settingsContext';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import { getSnoozedUntil, subscribeToSnoozes } from '$lib/notifications/snoozes';
import { getAllTags } from '$lib/store/tags';
import { getChildTasks } from '$lib/store/tasks';
import type { Account } from '$types/account';
import type { TaskBadgeKey, TaskBadgeVisibility } from '$types/settings/categories/editor';
import type { Tag } from '$types/tag';
import type { Task } from '$types/task/model';
import { formatStartDate } from '$utils/date';

interface TaskItemBadgesProps {
  task: Task;
  accounts: Account[];
  activeCalendarId: string | null;
  activeTagId: string | null;
  showCompletedTasks: boolean;
  onTagClick: (tagId: string, event: MouseEvent) => void;
  onCalendarClick: (calendarId: string, event: MouseEvent) => void;
  onStartDateClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onDueDateClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onProgressClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onRepeatClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onToggleCollapsed: (e: MouseEvent) => void;
  badgeVisibility: TaskBadgeVisibility;
  badgeOrder: TaskBadgeKey[];
  hideDueDateBadge?: boolean;
  hideStartDateBadge?: boolean;
  hideCalendarBadge?: boolean;
}

export const TaskItemBadges = ({
  task,
  accounts,
  activeCalendarId,
  activeTagId,
  showCompletedTasks,
  onTagClick,
  onCalendarClick,
  onStartDateClick,
  onDueDateClick,
  onProgressClick,
  onRepeatClick,
  onToggleCollapsed,
  badgeVisibility,
  badgeOrder,
  hideDueDateBadge = false,
  hideStartDateBadge = false,
  hideCalendarBadge = false,
}: TaskItemBadgesProps) => {
  const { dateFormat } = useSettingsStore();
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const childTaskFilter = task.deletedAt ? 'deleted' : 'active';
  const allChildTasks = getChildTasks(task.uid, childTaskFilter);
  const hiddenChildCount = !showCompletedTasks
    ? allChildTasks.filter((c) => c.status === 'completed' || c.status === 'cancelled').length
    : 0;
  const completedSubtasks = allChildTasks.filter(
    (s) => s.status === 'completed' || s.status === 'cancelled',
  ).length;
  const totalSubtasks = allChildTasks.length;
  const allCalendars = accounts.flatMap((a) => a.calendars);
  const calendar = allCalendars.find((c) => c.id === task.calendarId);
  const calendarColor = calendar?.color ? resolveAccent(calendar.color) : resolvedAccentColor;
  const showCalendar = activeCalendarId === null && calendar && !hideCalendarBadge;
  const isUnstarted = task.startDate && new Date(task.startDate) > new Date();
  const startDateDisplay = isUnstarted && task.startDate ? formatStartDate(task.startDate) : null;
  const taskTags = (task.tags || [])
    .map((tagId) => getAllTags().find((t) => t.id === tagId))
    .filter((tag): tag is Tag => !!tag && tag.id !== activeTagId);
  const isSnoozed = useSyncExternalStore(
    subscribeToSnoozes,
    () => getSnoozedUntil(task.id) !== undefined,
    () => getSnoozedUntil(task.id) !== undefined,
  );

  const hasAnyVisibleBadge =
    (badgeVisibility.startDate && startDateDisplay && !hideStartDateBadge) ||
    (badgeVisibility.dueDate && task.dueDate && !hideDueDateBadge) ||
    (badgeVisibility.tags && taskTags.length > 0) ||
    (badgeVisibility.calendar && showCalendar) ||
    (badgeVisibility.url && task.url) ||
    (badgeVisibility.status && task.status === 'in-process') ||
    (badgeVisibility.repeat && task.rrule) ||
    (badgeVisibility.subtasks && totalSubtasks > 0) ||
    (badgeVisibility.snooze && isSnoozed);

  if (!hasAnyVisibleBadge) {
    return null;
  }

  const badgeRenderers: Record<TaskBadgeKey, () => ReactNode> = {
    startDate: () =>
      badgeVisibility.startDate && startDateDisplay && !hideStartDateBadge ? (
        <TaskItemStartDateBadge startDateDisplay={startDateDisplay} onClick={onStartDateClick} />
      ) : null,
    dueDate: () =>
      badgeVisibility.dueDate && !hideDueDateBadge ? (
        <TaskItemDueDateBadge dueDate={task.dueDate} onClick={onDueDateClick} />
      ) : null,
    tags: () =>
      badgeVisibility.tags
        ? taskTags.map((tag) => <TaskItemTagBadge key={tag.id} tag={tag} onTagClick={onTagClick} />)
        : null,
    calendar: () =>
      badgeVisibility.calendar && showCalendar && calendar ? (
        <TaskItemCalendarBadge
          calendar={calendar}
          calendarColor={calendarColor}
          onCalendarClick={onCalendarClick}
          readOnly={!!task.deletedAt}
        />
      ) : null,
    url: () => (badgeVisibility.url && task.url ? <TaskItemURLBadge url={task.url} /> : null),
    status: () =>
      badgeVisibility.status && task.status === 'in-process' ? (
        <TaskItemInProgressBadge percentComplete={task.percentComplete} onClick={onProgressClick} />
      ) : null,
    snooze: () => (badgeVisibility.snooze ? <TaskItemSnoozedBadge taskId={task.id} /> : null),
    repeat: () =>
      badgeVisibility.repeat && task.rrule ? (
        <TaskItemRepeatBadge
          rrule={task.rrule}
          repeatFrom={task.repeatFrom}
          dateFormat={dateFormat}
          onClick={onRepeatClick}
        />
      ) : null,
    subtasks: () =>
      badgeVisibility.subtasks ? (
        <>
          {totalSubtasks > 0 && (
            <TaskItemSubtaskBadge
              completed={completedSubtasks}
              total={totalSubtasks}
              isCollapsed={!!task.isCollapsed}
              onToggleCollapsed={onToggleCollapsed}
            />
          )}
          {hiddenChildCount > 0 && <TaskItemHiddenSubtasksBadge count={hiddenChildCount} />}
        </>
      ) : null,
  };

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {badgeOrder.map((badgeKey) => (
        <Fragment key={badgeKey}>{badgeRenderers[badgeKey]()}</Fragment>
      ))}
    </div>
  );
};
