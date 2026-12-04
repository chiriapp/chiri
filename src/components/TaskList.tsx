import { closestCenter, DndContext, DragOverlay, type Modifier } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useVirtualizer } from '@tanstack/react-virtual';
import ClipboardPlus from 'lucide-react/icons/clipboard-plus';
import FunnelX from 'lucide-react/icons/funnel-x';
import SearchX from 'lucide-react/icons/search-x';
import Trash2 from 'lucide-react/icons/trash-2';
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { RecentlyDeletedNoticeBanner } from '$components/banners/RecentlyDeletedNoticeBanner';
import { ShortcutKeycaps } from '$components/ShortcutKeycaps';
import { TaskGroupHeader } from '$components/TaskGroupHeader';
import { TaskQuickAddInput } from '$components/TaskQuickAddInput';
import { TaskItem } from '$components/taskItem/TaskItem';
import { DEFAULT_SORT_CONFIG, DEFAULT_TASK_GROUP_CONFIG } from '$constants';
import { useSettingsStore } from '$context/settingsContext';
import { useTaskHighlight } from '$context/taskHighlightContext';
import { useCreateTask } from '$hooks/queries/useTasks';
import { useUIState } from '$hooks/queries/useUIState';
import { useVisibleTaskGroups, type VisibleTaskGroup } from '$hooks/queries/useVisibleTasks';
import { truncateName, useSortableDrag } from '$hooks/ui/useSortableDrag';
import { useTaskListSelection } from '$hooks/ui/useTaskListSelection';
import { useTaskRowScroll } from '$hooks/ui/useTaskRowScroll';
import { getEffectiveTaskGroupConfig } from '$lib/task/grouping';
import type { LucideIcon } from '$types/lucide';
import type { KeyboardShortcut } from '$types/shortcuts';
import type { FlattenedTask } from '$types/store/tasks';
import { getSortableItemKey } from '$utils/sortable';

const TASK_ROW_ESTIMATED_HEIGHT = 104;
const GROUP_HEADER_ESTIMATED_HEIGHT = 36;
const TASK_LIST_OVERSCAN = 6;

type TaskListRow =
  | {
      key: string;
      type: 'group-header';
      group: VisibleTaskGroup;
      isCollapsed: boolean;
    }
  | {
      key: string;
      type: 'task';
      group: VisibleTaskGroup;
      task: FlattenedTask;
      isLastInGroup: boolean;
    };

const getEmptyState = (
  isRecentlyDeleted: boolean,
  isFilterView: boolean,
  isSearching: boolean,
  newTaskShortcut: KeyboardShortcut | undefined,
): { Icon: LucideIcon; title: string; description: ReactNode } => {
  if (isRecentlyDeleted) {
    return {
      Icon: Trash2,
      title: isSearching ? 'No deleted tasks found' : 'Recently Deleted is empty',
      description: isSearching
        ? 'Try adjusting your search terms.'
        : 'Deleted tasks will appear here until you restore or permanently delete them.',
    };
  }

  if (isSearching) {
    return {
      Icon: SearchX,
      title: 'No tasks found',
      description: 'Try adjusting your search terms.',
    };
  }

  if (isFilterView) {
    return {
      Icon: FunnelX,
      title: 'No tasks match this filter',
      description: 'Tasks will appear here when they match this filter.',
    };
  }

  return {
    Icon: ClipboardPlus,
    title: 'No tasks yet',
    description: (
      <>
        Add a task above
        {newTaskShortcut?.key ? (
          <>
            {' or press '}
            <ShortcutKeycaps shortcut={newTaskShortcut} />
          </>
        ) : null}{' '}
        to create a new task.
      </>
    ),
  };
};

export const TaskList = () => {
  const { data: uiState } = useUIState();
  const { keyboardShortcuts, newTaskReveal } = useSettingsStore();
  const { highlightedTaskId, highlightTask } = useTaskHighlight();
  const visibleTaskGroups = useVisibleTaskGroups();
  const taskListRef = useRef<HTMLDivElement>(null);
  const taskVirtualContentRef = useRef<HTMLDivElement>(null);
  const [collapsedGroupKeys, setCollapsedGroupKeys] = useState<ReadonlySet<string>>(new Set());
  const initializedDefaultGroupKeys = useRef(new Set<string>());
  useEffect(() => {
    const defaults = visibleTaskGroups
      .filter(
        (group) => group.defaultCollapsed && !initializedDefaultGroupKeys.current.has(group.key),
      )
      .map((group) => group.key);
    if (defaults.length === 0) return;

    for (const key of defaults) initializedDefaultGroupKeys.current.add(key);
    setCollapsedGroupKeys((keys) => new Set([...keys, ...defaults]));
  }, [visibleTaskGroups]);
  const displayedTaskGroups = useMemo(
    () => visibleTaskGroups.filter((group) => !collapsedGroupKeys.has(group.key)),
    [collapsedGroupKeys, visibleTaskGroups],
  );
  const flattenedTasks = useMemo(
    () => displayedTaskGroups.flatMap((group) => group.tasks),
    [displayedTaskGroups],
  );
  const createTaskMutation = useCreateTask();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [revealTaskId, setRevealTaskId] = useState<string | null>(null);
  const newTaskInputRef = useRef<HTMLInputElement>(null);

  const sortConfig = uiState?.sortConfig ?? DEFAULT_SORT_CONFIG;
  const taskGroupConfig = uiState?.taskGroupConfig ?? DEFAULT_TASK_GROUP_CONFIG;
  const activeCalendarId = uiState?.activeCalendarId ?? null;
  const effectiveTaskGroupConfig = getEffectiveTaskGroupConfig(taskGroupConfig, activeCalendarId);
  const searchQuery = uiState?.searchQuery ?? '';
  const activeView = uiState?.activeView ?? 'tasks';
  const taskGroupKeys = useMemo(
    () =>
      new Map(
        displayedTaskGroups.flatMap((group) => group.tasks.map((task) => [task.id, group.key])),
      ),
    [displayedTaskGroups],
  );
  const getDragScope = useCallback(
    (task: (typeof flattenedTasks)[number]) =>
      effectiveTaskGroupConfig.mode === 'none' ? 'all' : (taskGroupKeys.get(task.id) ?? task.id),
    [effectiveTaskGroupConfig.mode, taskGroupKeys],
  );

  const {
    activeItem: activeTask,
    targetIndent,
    targetParentName,
    originalIndentRef,
    visibleItems: visibleFlattenedTasks,
    sensors,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleDragCancel,
  } = useSortableDrag({ flattenedItems: flattenedTasks, minIndent: 0, getDragScope });

  const visibleTaskIds = useMemo(
    () => new Set(visibleFlattenedTasks.map((task) => task.id)),
    [visibleFlattenedTasks],
  );
  const sortableTaskIds = useMemo(
    () => visibleFlattenedTasks.map((task) => task.id),
    [visibleFlattenedTasks],
  );

  const showGroupHeaders = effectiveTaskGroupConfig.mode !== 'none';
  const taskListRows = useMemo(() => {
    const rows: TaskListRow[] = [];

    for (const group of visibleTaskGroups) {
      const isCollapsed = collapsedGroupKeys.has(group.key);
      const tasks = group.tasks.filter((task) => visibleTaskIds.has(task.id));
      if (tasks.length === 0 && !isCollapsed) continue;

      if (showGroupHeaders) {
        rows.push({
          key: `group:${group.key}`,
          type: 'group-header',
          group,
          isCollapsed,
        });
      }

      if (isCollapsed) continue;
      for (const [index, task] of tasks.entries()) {
        rows.push({
          key: getSortableItemKey(task.id, task.parentUid),
          type: 'task',
          group,
          task,
          isLastInGroup: index === tasks.length - 1,
        });
      }
    }

    return rows;
  }, [collapsedGroupKeys, showGroupHeaders, visibleTaskGroups, visibleTaskIds]);

  const taskRowIndexById = useMemo(() => {
    const indexes = new Map<string, number>();
    for (const [index, row] of taskListRows.entries()) {
      if (row.type === 'task') indexes.set(row.task.id, index);
    }
    return indexes;
  }, [taskListRows]);

  const groupTaskRowBounds = useMemo(() => {
    const bounds = new Map<string, { first: number; last: number }>();
    for (const [index, row] of taskListRows.entries()) {
      if (row.type !== 'task') continue;
      const current = bounds.get(row.group.key);
      if (current) current.last = index;
      else bounds.set(row.group.key, { first: index, last: index });
    }
    return bounds;
  }, [taskListRows]);

  const taskListRowOffsets = useMemo(() => {
    const offsets = [0];
    for (const row of taskListRows) {
      const estimatedSize =
        row.type === 'group-header' ? GROUP_HEADER_ESTIMATED_HEIGHT : TASK_ROW_ESTIMATED_HEIGHT;
      offsets.push((offsets[offsets.length - 1] ?? 0) + estimatedSize);
    }
    return offsets;
  }, [taskListRows]);

  const taskListVirtualizer = useVirtualizer({
    count: taskListRows.length,
    getScrollElement: () => taskListRef.current,
    estimateSize: (index) =>
      taskListRows[index]?.type === 'group-header'
        ? GROUP_HEADER_ESTIMATED_HEIGHT
        : TASK_ROW_ESTIMATED_HEIGHT,
    getItemKey: (index) => taskListRows[index]?.key ?? index,
    overscan: TASK_LIST_OVERSCAN,
    directDomUpdates: true,
    directDomUpdatesMode: 'position',
  });

  const setTaskVirtualContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      taskVirtualContentRef.current = node;
      taskListVirtualizer.containerRef(node);
    },
    [taskListVirtualizer],
  );

  const highlightedOrSelectedTaskId = highlightedTaskId ?? uiState?.selectedTaskId ?? null;
  const lastRowIndex = taskListRows.length - 1;
  const rowScrollTarget = {
    lastRowIndex,
    virtualizer: taskListVirtualizer,
    scrollElementRef: taskListRef,
    contentRef: taskVirtualContentRef,
  };
  useTaskRowScroll({
    taskId: highlightedOrSelectedTaskId,
    rowIndex:
      highlightedOrSelectedTaskId === null
        ? undefined
        : taskRowIndexById.get(highlightedOrSelectedTaskId),
    // a highlight is a "look here", so it lands where the task card's own reveal expects it
    align: highlightedTaskId ? 'center' : 'auto',
    ...rowScrollTarget,
  });
  // a task added to the list from the quick-add field is revealed too, without taking
  // the selection or the input's focus away from the next task
  useTaskRowScroll({
    taskId: revealTaskId,
    rowIndex: revealTaskId === null ? undefined : taskRowIndexById.get(revealTaskId),
    ...rowScrollTarget,
  });

  const restrictTaskDragToGroup = useCallback<Modifier>(
    ({ draggingNodeRect, transform }) => {
      const activeGroupKey = activeTask ? taskGroupKeys.get(activeTask.id) : undefined;
      const rowBounds = activeGroupKey ? groupTaskRowBounds.get(activeGroupKey) : undefined;
      const virtualContent = taskVirtualContentRef.current;
      if (!rowBounds || !virtualContent || !draggingNodeRect) {
        return transform;
      }

      const virtualContentTop = virtualContent.getBoundingClientRect().top;
      const totalEstimatedSize = taskListRowOffsets[taskListRowOffsets.length - 1] ?? 0;
      const measurementScale =
        totalEstimatedSize > 0 ? taskListVirtualizer.getTotalSize() / totalEstimatedSize : 1;
      const groupTop = virtualContentTop + taskListRowOffsets[rowBounds.first] * measurementScale;
      const groupBottom =
        virtualContentTop + taskListRowOffsets[rowBounds.last + 1] * measurementScale;
      return {
        ...transform,
        y: Math.min(
          Math.max(transform.y, groupTop - draggingNodeRect.top),
          groupBottom - draggingNodeRect.bottom,
        ),
      };
    },
    [activeTask, groupTaskRowBounds, taskGroupKeys, taskListRowOffsets, taskListVirtualizer],
  );

  const {
    clearSelection,
    handleSelectionCheckboxClick,
    handleTaskClick,
    handleTaskContextMenu,
    isSelectionMode,
    selectedTaskIdSet,
  } = useTaskListSelection({ visibleTasks: visibleFlattenedTasks });

  const handleCreateTaskFromInput = () => {
    const title = newTaskTitle.trim();
    if (!title) return;

    clearSelection();
    createTaskMutation.mutate(
      { title },
      {
        onSuccess: (task) => {
          // the highlight provider reveals the row itself, through the same target as a
          // notification click
          if (newTaskReveal === 'highlight') highlightTask(task.id);
          else if (newTaskReveal === 'scroll') setRevealTaskId(task.id);
        },
      },
    );
    setNewTaskTitle('');
  };

  const handleTaskKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleCreateTaskFromInput();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setNewTaskTitle('');
    }
  };

  const newTaskShortcut = keyboardShortcuts.find((shortcut) => shortcut.id === 'new-task');

  // group order is derived from task properties; manual drag-reordering applies within each group.
  const isRecentlyDeleted = activeView === 'recently-deleted';
  const isFilterView = activeView === 'filter';
  const isDragEnabled = sortConfig.mode === 'manual' && !isRecentlyDeleted;
  const taskListHeader = isRecentlyDeleted ? (
    <div className="app-task-list shrink-0 bg-surface-50 px-4 py-4 dark:bg-surface-900">
      <RecentlyDeletedNoticeBanner />
    </div>
  ) : (
    <TaskQuickAddInput
      inputRef={newTaskInputRef}
      onCreate={handleCreateTaskFromInput}
      onKeyDown={handleTaskKeyDown}
      onTitleChange={setNewTaskTitle}
      title={newTaskTitle}
    />
  );

  const visibleTaskCount = visibleTaskGroups.reduce(
    (count, group) => count + group.tasks.length,
    0,
  );
  if (visibleTaskCount === 0) {
    const isSearching = searchQuery.trim().length > 0;
    const { Icon, title, description } = getEmptyState(
      isRecentlyDeleted,
      isFilterView,
      isSearching,
      newTaskShortcut,
    );

    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {taskListHeader}
        <div className="app-task-list flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-4">
          <div className="flex flex-1 flex-col items-center justify-center p-4 text-center">
            <Icon className="mb-4 h-16 w-16 text-surface-500 dark:text-surface-600" />
            <h3 className="mb-2 font-medium text-lg text-surface-700 dark:text-surface-300">
              {title}
            </h3>
            <p className="mb-6 text-surface-500 dark:text-surface-400">{description}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {taskListHeader}

      <div
        ref={taskListRef}
        className="app-task-list min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="px-4 pt-1.5 pb-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={
              effectiveTaskGroupConfig.mode === 'none' ? undefined : [restrictTaskDragToGroup]
            }
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <SortableContext
              items={sortableTaskIds}
              strategy={verticalListSortingStrategy}
              disabled={!isDragEnabled}
            >
              <div ref={setTaskVirtualContentRef} className="relative">
                {taskListVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = taskListRows[virtualRow.index];
                  if (!row) return null;

                  return (
                    <div
                      key={row.key}
                      data-index={virtualRow.index}
                      ref={taskListVirtualizer.measureElement}
                      className="absolute left-0 w-full"
                    >
                      {row.type === 'group-header' ? (
                        <div className={row.isCollapsed ? 'pb-4' : ''}>
                          <TaskGroupHeader
                            group={row.group}
                            isCollapsed={row.isCollapsed}
                            onToggleCollapsed={() =>
                              setCollapsedGroupKeys((keys) => {
                                const next = new Set(keys);
                                if (next.has(row.group.key)) next.delete(row.group.key);
                                else next.add(row.group.key);
                                return next;
                              })
                            }
                          />
                        </div>
                      ) : (
                        <div className={row.isLastInGroup && showGroupHeaders ? 'pb-4' : 'pb-1.5'}>
                          <TaskItem
                            task={row.task}
                            depth={row.task.depth}
                            ancestorIds={row.task.ancestorIds}
                            isDragEnabled={isDragEnabled && !isSelectionMode}
                            isMultiSelected={selectedTaskIdSet.has(row.task.id)}
                            isSelectionMode={isSelectionMode}
                            hideDueDateBadge={
                              row.group.key.startsWith('due-date:') &&
                              row.group.key !== 'due-date:overdue' &&
                              !row.task.parentUid
                            }
                            hideStartDateBadge={
                              row.group.key.startsWith('start-date:') && !row.task.parentUid
                            }
                            hideCalendarBadge={row.group.key.startsWith('calendar:')}
                            onTaskClick={handleTaskClick}
                            onSelectionCheckboxClick={handleSelectionCheckboxClick}
                            onTaskContextMenu={handleTaskContextMenu}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </SortableContext>

            <DragOverlay dropAnimation={null}>
              {activeTask ? (
                <div
                  className="drag-overlay relative"
                  style={{ marginLeft: `${targetIndent * 24}px` }}
                >
                  {targetIndent !== originalIndentRef.current && (
                    <div className="absolute -top-6 left-2 whitespace-nowrap rounded-sm bg-primary-500 px-2 py-0.5 text-primary-contrast text-xs shadow-sm">
                      {targetIndent > originalIndentRef.current
                        ? `→ Nest in ${truncateName(targetParentName || 'parent')}`
                        : targetIndent === 0
                          ? '← Move to root'
                          : `← Move under ${truncateName(targetParentName || 'parent')}`}
                    </div>
                  )}
                  <TaskItem
                    task={activeTask}
                    depth={0}
                    ancestorIds={[]}
                    isDragEnabled={false}
                    isOverlay
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  );
};
