import type { AnimateLayoutChanges } from '@dnd-kit/sortable';
import { defaultAnimateLayoutChanges, useSortable } from '@dnd-kit/sortable';
import Plus from 'lucide-react/icons/plus';
import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from 'react';
import { DatePickerModal } from '$components/modals/DatePickerModal';
import { RepeatModal } from '$components/modals/RepeatModal/RepeatModal';
import { Tooltip } from '$components/Tooltip';
import { TaskItemBadges } from '$components/taskItem/TaskItemBadges';
import { TaskItemCheckbox } from '$components/taskItem/TaskItemCheckbox';
import { TaskItemContextMenu } from '$components/taskItem/TaskItemContextMenu';
import { TaskItemTitle } from '$components/taskItem/TaskItemTitle';
import { getPriorityColor, getPriorityRingColor } from '$constants/priority';
import { useSettingsStore } from '$context/settingsContext';
import { useTaskHighlight } from '$context/taskHighlightContext';
import { useAccounts } from '$hooks/queries/useAccounts';
import { useCreateTask, useToggleTaskComplete, useUpdateTask } from '$hooks/queries/useTasks';
import {
  consumeSelectedTaskListScroll,
  useSetActiveAccount,
  useSetActiveCalendar,
  useSetActiveTag,
  useSetSelectedTask,
  useUIState,
} from '$hooks/queries/useUIState';
import { useContextMenu } from '$hooks/ui/useContextMenu';
import { usePrefersReducedMotion } from '$hooks/ui/usePrefersReducedMotion';
import { useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import { refreshStaleCursorAfterLayoutAtEventPoint } from '$hooks/ui/useStaleCursorReset';
import { filterCalDavDescription } from '$lib/ical/vtodo';
import { toggleTaskCollapsed } from '$lib/store/tasks';
import type { Account } from '$types/account';
import type { TaskTitleLines } from '$types/settings/categories/layout';
import type { Task } from '$types/task/model';
import { getContrastTextColor } from '$utils/color';
import { getSortableItemDisabled, getSortableItemId } from '$utils/sortable';

// moved outside component. does not close over any component state
const createAnimateLayoutChanges =
  (prefersReducedMotion: boolean): AnimateLayoutChanges =>
  (args) => {
    if (prefersReducedMotion) return false;
    const { isSorting, wasDragging } = args;
    if (wasDragging || !isSorting) return false;
    return defaultAnimateLayoutChanges(args);
  };

const BADGE_VIEW_SWITCH_CURSOR_RESET_DELAY_FRAMES = 4;

interface TaskItemProps {
  task: Task;
  depth: number;
  ancestorIds: string[];
  isDragEnabled: boolean;
  isOverlay?: boolean;
  isMultiSelected?: boolean;
  isSelectionMode?: boolean;
  hideDueDateBadge?: boolean;
  hideStartDateBadge?: boolean;
  hideCalendarBadge?: boolean;
  onTaskClick?: (task: Task, e: MouseEvent) => void;
  onSelectionCheckboxClick?: (task: Task, e: MouseEvent) => void;
  onTaskContextMenu?: (task: Task, e: MouseEvent) => void;
}

const getBackgroundClass = (
  isMultiSelected: boolean,
  isOverlay: boolean | undefined,
  contextMenu: unknown,
) => {
  if (isMultiSelected && !isOverlay) return 'bg-surface-100 dark:bg-surface-700';
  if (contextMenu && !isOverlay) return 'bg-surface-100 dark:bg-surface-700/60';
  return 'bg-white dark:bg-surface-800';
};

const getBorderClass = (isVisuallySelected: boolean, priority: Task['priority']) => {
  if (isVisuallySelected) return '';
  if (priority === 'none') return 'border-surface-300 dark:border-surface-700';
  return '';
};

const getOpacityClass = (status: Task['status'], isUnstarted: boolean) => {
  if (status === 'completed' || status === 'cancelled') return 'opacity-80 dark:opacity-60';
  if (isUnstarted) return 'opacity-85 dark:opacity-70';
  return '';
};

const getTaskTitleClass = (titleLines: TaskTitleLines) =>
  titleLines === 'multiple' ? 'whitespace-normal wrap-break-word' : 'truncate';

const getSelectionClass = (
  isSelected: boolean,
  isMultiSelected: boolean,
  isHighlighted: boolean,
  priority: Task['priority'],
) => {
  if (isHighlighted)
    return 'border-primary-ink bg-primary-50/40 dark:bg-primary-900/20 ring-2 ring-primary-ink ring-offset-2 dark:ring-offset-surface-900';
  if (isMultiSelected)
    return 'border-surface-400 dark:border-surface-500 ring-1 ring-surface-300 dark:ring-surface-600';
  if (isSelected) return `border-transparent ${getPriorityRingColor(priority)}`;
  return '';
};

const isTaskEditable = (task: Task, isOverlay: boolean | undefined) =>
  !task.deletedAt && !isOverlay;

const shouldFocusSelectedTask = (
  isSelected: boolean,
  isEditorOpen: boolean,
  isMultiSelected: boolean,
  isOverlay: boolean | undefined,
  taskElement: HTMLDivElement | null,
) =>
  isSelected &&
  !isEditorOpen &&
  !isMultiSelected &&
  !isOverlay &&
  document.activeElement !== taskElement;

export const TaskItem = ({
  task,
  depth,
  ancestorIds,
  isDragEnabled,
  isOverlay,
  isMultiSelected = false,
  isSelectionMode = false,
  hideDueDateBadge = false,
  hideStartDateBadge = false,
  hideCalendarBadge = false,
  onTaskClick,
  onSelectionCheckboxClick,
  onTaskContextMenu,
}: TaskItemProps) => {
  const { data: uiState } = useUIState();
  const { data: accounts = [] } = useAccounts();
  const { highlightedTaskId } = useTaskHighlight();
  const toggleTaskCompleteMutation = useToggleTaskComplete();
  const updateTaskMutation = useUpdateTask();
  const createTaskMutation = useCreateTask('created', { selectCreatedTask: true });
  const setSelectedTaskMutation = useSetSelectedTask();
  const setActiveTagMutation = useSetActiveTag();
  const setActiveCalendarMutation = useSetActiveCalendar();
  const setActiveAccountMutation = useSetActiveAccount();
  const {
    taskTitleLines,
    showTaskDescriptions,
    taskBadgeVisibility,
    taskBadgeOrder,
    useAccentColorForCheckboxes,
  } = useSettingsStore();
  const resolvedAccentColor = useResolvedAccentColor();
  const { contextMenu, handleContextMenu, handleCloseContextMenu, setContextMenu } =
    useContextMenu();
  const prefersReducedMotion = usePrefersReducedMotion();

  // ref for the task element to manage focus
  const taskElementRef = useRef<HTMLDivElement>(null);

  const selectedTaskId = uiState?.selectedTaskId ?? null;
  const isEditorOpen = uiState?.isEditorOpen === true;
  const activeCalendarId = uiState?.activeCalendarId ?? null;
  const activeTagId = uiState?.activeTagId ?? null;
  const showCompletedTasks = uiState?.showCompletedTasks ?? true;
  const isSelected = selectedTaskId === task.id;
  const isHighlighted = highlightedTaskId === task.id;
  const isVisuallySelected = isSelected || isMultiSelected || isHighlighted;

  // focus the task element when it becomes selected via keyboard navigation
  useEffect(() => {
    if (
      !shouldFocusSelectedTask(
        isSelected,
        isEditorOpen,
        isMultiSelected,
        isOverlay,
        taskElementRef.current,
      )
    )
      return;
    taskElementRef.current?.focus();
  }, [isEditorOpen, isSelected, isMultiSelected, isOverlay]);

  // scroll newly-created tasks into view when they are selected
  useEffect(() => {
    if (
      !isSelected ||
      isMultiSelected ||
      isOverlay ||
      !taskElementRef.current ||
      !consumeSelectedTaskListScroll(task.id)
    ) {
      return;
    }

    taskElementRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [isSelected, isMultiSelected, isOverlay, prefersReducedMotion, task.id]);

  // scroll the task into view when it is highlighted from a notification click
  useEffect(() => {
    if (isHighlighted && !isOverlay && taskElementRef.current) {
      taskElementRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  }, [isHighlighted, isOverlay, prefersReducedMotion]);

  const checkmarkColor = getContrastTextColor(resolvedAccentColor);

  const sortableId = getSortableItemId(task.id, isOverlay);
  const sortableDisabled = getSortableItemDisabled(isDragEnabled, isOverlay);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: sortableId,
    disabled: sortableDisabled,
    data: { ancestorIds },
    animateLayoutChanges: createAnimateLayoutChanges(prefersReducedMotion),
  });

  const mergedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    taskElementRef.current = node;
  };

  // disable all transitions - items will snap to positions immediately
  // prevents the "jumping" animation when drag ends and displaced items return to their natural positions
  const style: CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0 : undefined,
    pointerEvents: isDragging ? 'none' : undefined,
  };

  const isUnstarted = !!(task.startDate && new Date(task.startDate) > new Date());

  const handleClick = (e: MouseEvent) => {
    if (
      (e.target as HTMLElement).closest('.task-checkbox-wrapper') ||
      (e.target as HTMLElement).closest('.collapse-button')
    ) {
      return;
    }

    onTaskClick?.(task, e);
  };

  const handleTaskContextMenu = (e: MouseEvent) => {
    onTaskContextMenu?.(task, e);
    handleContextMenu(e);
  };

  const [flashComplete, setFlashComplete] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);
  const [showRepeatModal, setShowRepeatModal] = useState(false);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canEditTask = isTaskEditable(task, isOverlay);
  const titleClassName = getTaskTitleClass(taskTitleLines);
  const description = showTaskDescriptions ? filterCalDavDescription(task.description) : undefined;

  const handleCheckboxClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (isSelectionMode) {
      onSelectionCheckboxClick?.(task, e);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey) {
      onTaskClick?.(task, e);
      return;
    }
    if (task.deletedAt) return;
    if (task.rrule && task.status !== 'completed') {
      setFlashComplete(true);
      flashTimerRef.current = setTimeout(() => setFlashComplete(false), 600);
    }
    toggleTaskCompleteMutation.mutate(task.id);
  };

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  const handleToggleCollapsed = (e: MouseEvent) => {
    e.stopPropagation();
    toggleTaskCollapsed(task.id);
  };

  const handleAddSubtask = (e: MouseEvent) => {
    e.stopPropagation();
    createTaskMutation.mutate({
      title: '',
      parentUid: task.uid,
      accountId: task.accountId,
      calendarId: task.calendarId,
    });
  };

  const handleStartDateClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setShowStartDatePicker(true);
  };

  const handleDueDateClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setShowDueDatePicker(true);
  };

  const handleProgressClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setSelectedTaskMutation.mutate({ id: task.id, focusEditorField: 'progress' });
  };

  const resetStaleBadgeCursor = (event: MouseEvent) => {
    // WebKit can keep a badge's pointer cursor after switching to the tag/calendar view
    refreshStaleCursorAfterLayoutAtEventPoint(event, {
      delayFrames: BADGE_VIEW_SWITCH_CURSOR_RESET_DELAY_FRAMES,
    });
  };

  const handleTagClick = (tagId: string, event: MouseEvent) => {
    resetStaleBadgeCursor(event);
    setActiveTagMutation.mutate(tagId);
  };

  const handleCalendarClick = (calendarId: string, event: MouseEvent) => {
    resetStaleBadgeCursor(event);
    const account = accounts.find((a: Account) => a.calendars.some((c) => c.id === calendarId));
    if (account) setActiveAccountMutation.mutate(account.id);
    setActiveCalendarMutation.mutate(calendarId);
  };

  const marginLeft = depth * 24;
  const paddingLeft = 12 + depth * 4;

  const containerClass = [
    'group relative flex items-start gap-3 pr-3 rounded-lg border outline-hidden',
    isHighlighted ? 'task-item-transition' : '',
    'focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-900',
    'py-3',
    getBackgroundClass(isMultiSelected, isOverlay, contextMenu),
    isOverlay ? 'shadow-xl' : 'shadow-xs hover:shadow-md',
    getBorderClass(isVisuallySelected, task.priority),
    getOpacityClass(task.status, isUnstarted),
    isDragging ? 'cursor-grabbing' : 'cursor-pointer',
    !isOverlay ? 'hover:bg-surface-50 dark:hover:bg-surface-800/70' : '',
    getSelectionClass(isSelected, isMultiSelected, isHighlighted, task.priority),
    getPriorityColor(task.priority),
  ].join(' ');

  const editableBadgeProps = canEditTask
    ? {
        onStartDateClick: handleStartDateClick,
        onDueDateClick: handleDueDateClick,
        onProgressClick: handleProgressClick,
        onRepeatClick: (event: MouseEvent<HTMLButtonElement>) => {
          event.stopPropagation();
          setShowRepeatModal(true);
        },
      }
    : {};

  const badgesProps = {
    task,
    accounts,
    activeCalendarId,
    activeTagId,
    showCompletedTasks,
    onTagClick: handleTagClick,
    onCalendarClick: handleCalendarClick,
    ...editableBadgeProps,
    onToggleCollapsed: handleToggleCollapsed,
    badgeVisibility: taskBadgeVisibility,
    badgeOrder: taskBadgeOrder,
    hideDueDateBadge,
    hideStartDateBadge,
    hideCalendarBadge,
  };

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: task item div contains complex drag-drop layout that button element can't support */}
      <div
        ref={mergedRef}
        style={{ ...style, marginLeft: `${marginLeft}px`, paddingLeft: `${paddingLeft}px` }}
        {...attributes}
        {...(isDragEnabled ? listeners : {})}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button')) {
            handleClick(e as unknown as MouseEvent);
          }
        }}
        onContextMenu={handleTaskContextMenu}
        role="button"
        aria-pressed={isVisuallySelected}
        tabIndex={0}
        data-context-menu
        className={containerClass}
      >
        <div className="task-checkbox-wrapper shrink-0">
          <TaskItemCheckbox
            status={task.status}
            flashComplete={flashComplete}
            checkmarkColor={checkmarkColor}
            useAccentColor={useAccentColorForCheckboxes}
            onClick={handleCheckboxClick}
            disabled={!!task.deletedAt}
            nativeDisabled={!!task.deletedAt && !onTaskClick}
            selectionMode={isSelectionMode}
            selected={isMultiSelected}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <TaskItemTitle
              title={task.title}
              status={task.status}
              isUnstarted={isUnstarted}
              isSubtask={!!task.parentUid}
              className={`min-w-0 flex-1 ${titleClassName} font-medium text-sm leading-5`}
            />
          </div>

          {description && (
            <div
              className={`mt-1 line-clamp-1 text-xs ${task.status === 'completed' || task.status === 'cancelled' ? 'text-surface-500 dark:text-surface-500' : 'text-surface-500 dark:text-surface-400'}`}
            >
              {description}
            </div>
          )}
          <TaskItemBadges {...badgesProps} />
        </div>

        {canEditTask && (
          <Tooltip content="Add subtask">
            <button
              type="button"
              onClick={handleAddSubtask}
              aria-label="Add subtask"
              className="shrink-0 cursor-pointer rounded text-surface-500 opacity-0 outline-hidden transition-[color,opacity] hover:text-surface-700 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset group-hover:opacity-100 dark:text-surface-400 dark:hover:text-surface-200"
            >
              <Plus className="size-5" />
            </button>
          </Tooltip>
        )}
      </div>

      {contextMenu && (
        <TaskItemContextMenu
          task={task}
          contextMenu={contextMenu}
          onClose={handleCloseContextMenu}
          setContextMenu={setContextMenu}
        />
      )}

      {showStartDatePicker && (
        <DatePickerModal
          isOpen
          onClose={() => setShowStartDatePicker(false)}
          value={task.startDate ? new Date(task.startDate) : undefined}
          onChange={(date, allDay) =>
            updateTaskMutation.mutate({
              id: task.id,
              updates: { startDate: date, startDateAllDay: allDay },
            })
          }
          title="Start Date"
          allDay={task.startDateAllDay}
        />
      )}

      {showDueDatePicker && (
        <DatePickerModal
          isOpen
          onClose={() => setShowDueDatePicker(false)}
          value={task.dueDate ? new Date(task.dueDate) : undefined}
          onChange={(date, allDay) =>
            updateTaskMutation.mutate({
              id: task.id,
              updates: { dueDate: date, dueDateAllDay: allDay },
            })
          }
          title="Due Date"
          allDay={task.dueDateAllDay}
        />
      )}

      {showRepeatModal && (
        <RepeatModal
          isOpen={showRepeatModal}
          onClose={() => setShowRepeatModal(false)}
          rrule={task.rrule}
          repeatFrom={task.repeatFrom ?? 0}
          dueDate={task.dueDate ? new Date(task.dueDate) : undefined}
          onSave={(rrule, repeatFrom) =>
            updateTaskMutation.mutate({ id: task.id, updates: { rrule, repeatFrom } })
          }
        />
      )}
    </>
  );
};
