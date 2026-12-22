import CheckCircle2 from 'lucide-react/icons/check-circle-2';
import TriangleAlert from 'lucide-react/icons/triangle-alert';
import { Fragment, type ReactNode } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';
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
import { getPriorityColor } from '$constants/priority';
import { filterCalDavDescription } from '$lib/ical/vtodo';
import type { Calendar } from '$types/calendar';
import type { TaskBadgeKey, TaskBadgeVisibility } from '$types/settings/categories/editor';
import type { DateFormat } from '$types/settings/categories/region';
import type { Tag } from '$types/tag';
import type { ParsedTaskWithStatus } from '$types/task/import';
import type { Status } from '$types/task/model';
import { formatStartDate } from '$utils/date';
import { splitCategoryNames } from '$utils/misc';

const toDate = (value: Date | string | undefined) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getTaskDepth = (
  task: ParsedTaskWithStatus,
  tasksByUid: Map<string, ParsedTaskWithStatus>,
) => {
  let depth = 0;
  let parentUid = task.parentUid;
  const seen = new Set<string>();

  while (parentUid && !seen.has(parentUid)) {
    seen.add(parentUid);
    const parent = tasksByUid.get(parentUid);
    if (!parent) break;
    depth += 1;
    parentUid = parent.parentUid;
  }

  return depth;
};

interface ImportPreviewTaskBadgesProps {
  task: ParsedTaskWithStatus;
  status: Status;
  isUnstarted: boolean;
  dueDate: Date | null;
  startDate: Date | null;
  taskTags: Tag[];
  subtaskStats: { completed: number; total: number } | undefined;
  selectedCalendar: Calendar | undefined;
  selectedCalendarColor: string;
  dateFormat: DateFormat;
  taskBadgeVisibility: TaskBadgeVisibility;
  taskBadgeOrder: TaskBadgeKey[];
  isCollapsed: boolean;
  onToggleSubtasks?: () => void;
}

const ImportPreviewTaskBadges = ({
  task,
  status,
  isUnstarted,
  dueDate,
  startDate,
  taskTags,
  subtaskStats,
  selectedCalendar,
  selectedCalendarColor,
  dateFormat,
  taskBadgeVisibility,
  taskBadgeOrder,
  isCollapsed,
  onToggleSubtasks,
}: ImportPreviewTaskBadgesProps) => {
  const badgeRenderers: Record<TaskBadgeKey, () => ReactNode> = {
    startDate: () =>
      taskBadgeVisibility.startDate && isUnstarted && startDate ? (
        <TaskItemStartDateBadge startDateDisplay={formatStartDate(startDate)} />
      ) : null,
    dueDate: () =>
      taskBadgeVisibility.dueDate && dueDate ? <TaskItemDueDateBadge dueDate={dueDate} /> : null,
    tags: () =>
      taskBadgeVisibility.tags && taskTags.length > 0
        ? taskTags.map((tag) => <TaskItemTagBadge key={tag.id} tag={tag} />)
        : null,
    calendar: () =>
      taskBadgeVisibility.calendar && selectedCalendar ? (
        <TaskItemCalendarBadge
          calendar={selectedCalendar}
          calendarColor={selectedCalendarColor}
          onCalendarClick={() => {}}
          readOnly
        />
      ) : null,
    url: () => (taskBadgeVisibility.url && task.url ? <TaskItemURLBadge url={task.url} /> : null),
    status: () =>
      taskBadgeVisibility.status && status === 'in-process' ? (
        <TaskItemInProgressBadge percentComplete={task.percentComplete} />
      ) : null,
    snooze: () => null,
    repeat: () =>
      taskBadgeVisibility.repeat && task.rrule ? (
        <TaskItemRepeatBadge
          rrule={task.rrule}
          repeatFrom={task.repeatFrom}
          dateFormat={dateFormat}
        />
      ) : null,
    subtasks: () =>
      taskBadgeVisibility.subtasks && subtaskStats && subtaskStats.total > 0 ? (
        <TaskItemSubtaskBadge
          completed={subtaskStats.completed}
          total={subtaskStats.total}
          isCollapsed={isCollapsed}
          onToggleCollapsed={
            onToggleSubtasks
              ? (event) => {
                  event.stopPropagation();
                  onToggleSubtasks();
                }
              : undefined
          }
        />
      ) : null,
  };

  const hasBadges = taskBadgeOrder.some((badgeKey) => badgeRenderers[badgeKey]() !== null);
  if (!hasBadges) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {taskBadgeOrder.map((badgeKey) => (
        <Fragment key={badgeKey}>{badgeRenderers[badgeKey]()}</Fragment>
      ))}
    </div>
  );
};

interface ImportPreviewTaskRowProps {
  task: ParsedTaskWithStatus;
  tasksByUid: Map<string, ParsedTaskWithStatus>;
  childStatsByParentUid: Map<string, { completed: number; total: number }>;
  tagsById: Map<string, Tag>;
  categoryTagsByName: Map<string, Tag>;
  selectedCalendar: Calendar | undefined;
  selectedCalendarColor: string;
  dateFormat: DateFormat;
  showTaskDescriptions: boolean;
  taskBadgeVisibility: TaskBadgeVisibility;
  taskBadgeOrder: TaskBadgeKey[];
  checkmarkColor: string;
  useAccentColorForCheckboxes: boolean;
  now: Date;
  isCollapsed: boolean;
  onToggleSubtasks?: () => void;
}

export const ImportPreviewTaskRow = ({
  task,
  tasksByUid,
  childStatsByParentUid,
  tagsById,
  categoryTagsByName,
  selectedCalendar,
  selectedCalendarColor,
  dateFormat,
  showTaskDescriptions,
  taskBadgeVisibility,
  taskBadgeOrder,
  checkmarkColor,
  useAccentColorForCheckboxes,
  now,
  isCollapsed,
  onToggleSubtasks,
}: ImportPreviewTaskRowProps) => {
  const dueDate = toDate(task.dueDate);
  const startDate = toDate(task.startDate);
  const isUnstarted = startDate !== null && startDate > now;
  const status: Status = task.status ?? (task.completed ? 'completed' : 'needs-action');
  const isCompleted = status === 'completed' || status === 'cancelled';
  const opacityClass = isCompleted
    ? 'opacity-80 dark:opacity-60'
    : isUnstarted
      ? 'opacity-85 dark:opacity-70'
      : '';
  const backgroundClass =
    task.importStatus === 'success'
      ? 'bg-semantic-success/10'
      : task.importStatus === 'error'
        ? 'bg-semantic-error/10'
        : 'bg-white dark:bg-surface-800';
  const priorityClass =
    task.priority && task.priority !== 'none' ? getPriorityColor(task.priority) : '';
  const description = showTaskDescriptions ? filterCalDavDescription(task.description ?? '') : '';
  const depth = getTaskDepth(task, tasksByUid);
  const resolvedTags = [
    ...(task.tags ?? []).map((tagId) => tagsById.get(tagId)),
    ...splitCategoryNames(task.categoryId).map((name) =>
      categoryTagsByName.get(name.toLowerCase()),
    ),
  ].filter((tag): tag is Tag => tag !== undefined);
  const taskTags = Array.from(new Map(resolvedTags.map((tag) => [tag.id, tag])).values());
  const subtaskStats = task.uid ? childStatsByParentUid.get(task.uid) : undefined;

  return (
    <div
      style={{
        marginLeft: `${depth * 24}px`,
        paddingLeft: `${12 + depth * 4}px`,
      }}
      className={`relative flex items-start gap-3 rounded-lg border py-3 pr-3 shadow-xs ${backgroundClass} ${priorityClass || 'border-surface-300 dark:border-surface-700'} ${opacityClass}`}
    >
      <span className="pointer-events-none shrink-0" aria-hidden="true" inert>
        <TaskItemCheckbox
          status={status}
          flashComplete={false}
          checkmarkColor={checkmarkColor}
          useAccentColor={useAccentColorForCheckboxes}
          onClick={() => {}}
          nativeDisabled
        />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <TaskItemTitle
            title={task.title || 'Untitled task'}
            status={status}
            isUnstarted={isUnstarted}
            className="min-w-0 flex-1 font-medium text-sm leading-5"
          />
          {task.importStatus === 'importing' ? (
            <LoadingSpinner className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
          ) : task.importStatus === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-semantic-success" />
          ) : task.importStatus === 'error' ? (
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-semantic-error" />
          ) : null}
        </div>

        {description && (
          <div
            className={`mt-1 line-clamp-1 text-xs ${
              isCompleted
                ? 'text-surface-500 dark:text-surface-500'
                : 'text-surface-500 dark:text-surface-400'
            }`}
          >
            {description}
          </div>
        )}

        <ImportPreviewTaskBadges
          task={task}
          status={status}
          isUnstarted={isUnstarted}
          dueDate={dueDate}
          startDate={startDate}
          taskTags={taskTags}
          subtaskStats={subtaskStats}
          selectedCalendar={selectedCalendar}
          selectedCalendarColor={selectedCalendarColor}
          dateFormat={dateFormat}
          taskBadgeVisibility={taskBadgeVisibility}
          taskBadgeOrder={taskBadgeOrder}
          isCollapsed={isCollapsed}
          onToggleSubtasks={onToggleSubtasks}
        />

        {task.importStatus === 'error' && task.importError && (
          <p className="mt-1 truncate text-semantic-error text-xs" title={task.importError}>
            {task.importError}
          </p>
        )}
      </div>
    </div>
  );
};
