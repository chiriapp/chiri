import { closestCenter, DndContext, DragOverlay } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import ArrowRight from 'lucide-react/icons/arrow-right';
import CheckCheck from 'lucide-react/icons/check-check';
import ChevronDown from 'lucide-react/icons/chevron-down';
import ChevronRight from 'lucide-react/icons/chevron-right';
import ListX from 'lucide-react/icons/list-x';
import Plus from 'lucide-react/icons/plus';
import { type KeyboardEvent, type MouseEvent, useCallback, useMemo, useRef, useState } from 'react';
import { TaskEditorEmptyState } from '$components/taskEditor/TaskEditorEmptyState';
import { TaskEditorSubtaskItem } from '$components/taskEditor/TaskEditorSubtaskItem';
import { useChildTasks, useCreateTask, useTasks } from '$hooks/queries/useTasks';
import { useSortConfig } from '$hooks/queries/useUIState';
import { truncateName, useSortableDrag } from '$hooks/ui/useSortableDrag';
import { getSortedTasks, getTaskById, toggleTaskCollapsed } from '$lib/store/tasks';
import type { FlattenedTask } from '$types/store/tasks';
import type { Task } from '$types/task/model';
import { flattenTasks, getSortableItemKey } from '$utils/sortable';

interface SubtasksProps {
  task: Task;
  checkmarkColor: string;
  useAccentColorForCheckboxes: boolean;
  updateTask: (id: string, updates: Partial<Task>) => void;
  moveTaskToRecentlyDeleted: (id: string) => Promise<boolean>;
  readOnly?: boolean;
}

export const TaskEditorSubtasks = ({
  task,
  checkmarkColor,
  useAccentColorForCheckboxes,
  updateTask,
  moveTaskToRecentlyDeleted,
  readOnly = false,
}: SubtasksProps) => {
  const createTaskMutation = useCreateTask();
  const childTaskFilter = task.deletedAt ? 'deleted' : 'active';
  const { data: childTasks = [] } = useChildTasks(task.uid, childTaskFilter);
  const childCount = childTasks.length;
  const { data: allTasks = [] } = useTasks();
  const sortConfig = useSortConfig();

  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const newSubtaskInputRef = useRef<HTMLInputElement>(null);
  const hasNewSubtaskTitle = newSubtaskTitle.trim().length > 0;
  const isCollapsed = !!task.isCollapsed;

  const flattenedSubtasks = useMemo<FlattenedTask[]>(() => {
    const getChildren = (uid: string) =>
      allTasks.filter((t) => {
        if (t.parentUid !== uid) return false;
        return childTaskFilter === 'deleted' ? !!t.deletedAt : !t.deletedAt;
      });

    return flattenTasks([task], getChildren, (tasks) => getSortedTasks(tasks, sortConfig));
  }, [task, allTasks, childTaskFilter, sortConfig]);

  // dropping a subtask into a collapsed parent would hide it, so expand that parent
  const expandCollapsedTask = useCallback((taskId: string) => {
    if (getTaskById(taskId)?.isCollapsed) toggleTaskCollapsed(taskId);
  }, []);

  const anySubtaskDragEnabled =
    sortConfig.mode === 'manual' && !readOnly && flattenedSubtasks.length > 2;

  const {
    activeItem: activeDragSubtask,
    targetIndent: targetSubtaskIndent,
    targetParentName: targetSubtaskParentName,
    originalIndentRef: subtaskOriginalIndentRef,
    visibleItems: visibleFlattenedSubtasks,
    sensors: subtaskSensors,
    handleDragStart: handleSubtaskDragStart,
    handleDragMove: handleSubtaskDragMove,
    handleDragEnd: handleSubtaskDragEnd,
    handleDragCancel: handleSubtaskDragCancel,
  } = useSortableDrag({
    flattenedItems: flattenedSubtasks,
    minIndent: 1,
    onDropIntoParent: expandCollapsedTask,
  });

  const handleAddChildTask = (title: string) => {
    createTaskMutation.mutate({
      title,
      parentUid: task.uid,
      accountId: task.accountId,
      calendarId: task.calendarId,
    });
  };

  const handleCreateSubtaskFromInput = () => {
    const title = newSubtaskTitle.trim();
    if (!title) return;

    handleAddChildTask(title);
    setNewSubtaskTitle('');
  };

  const handleSubtaskKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCreateSubtaskFromInput();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setNewSubtaskTitle('');
    }
  };

  const handleSubtaskBlur = () => {
    handleCreateSubtaskFromInput();
    setNewSubtaskTitle('');
  };

  const subtaskHeaderContent = (
    <>
      <CheckCheck className="h-4 w-4" />
      <span id="subtasks-label">Subtasks</span>
      {childCount > 0 && (
        <span className="bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400 rounded-full px-1.5 py-0.5 text-xs font-normal tabular-nums">
          {childCount}
        </span>
      )}
    </>
  );

  return (
    <div>
      <div className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium">
        {childCount > 0 ? (
          <button
            type="button"
            onClick={() => toggleTaskCollapsed(task.id)}
            aria-expanded={!isCollapsed}
            className="hover:text-surface-900 focus-visible:ring-primary-ink dark:hover:text-surface-100 flex w-full cursor-pointer items-center gap-2 rounded text-left outline-hidden transition-colors focus-visible:ring-2"
          >
            {subtaskHeaderContent}
            {isCollapsed ? (
              <ChevronRight aria-hidden="true" className="ml-auto h-4 w-4 shrink-0" />
            ) : (
              <ChevronDown aria-hidden="true" className="ml-auto h-4 w-4 shrink-0" />
            )}
          </button>
        ) : (
          subtaskHeaderContent
        )}
      </div>

      {!isCollapsed && (
        // biome-ignore lint/a11y/useSemanticElements: fieldset would change semantic structure; div with role="group" is appropriate here
        <div
          className={`overflow-hidden rounded-lg ${
            readOnly && childTasks.length === 0
              ? ''
              : 'border-surface-200 dark:border-surface-700 border'
          }`}
          role="group"
          aria-labelledby="subtasks-label"
        >
          {childTasks.length > 0 && (
            <div className="overflow-x-auto p-1">
              <div className="w-full min-w-max">
                <DndContext
                  sensors={subtaskSensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleSubtaskDragStart}
                  onDragMove={handleSubtaskDragMove}
                  onDragEnd={handleSubtaskDragEnd}
                  onDragCancel={handleSubtaskDragCancel}
                >
                  <SortableContext
                    items={visibleFlattenedSubtasks.slice(1).map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {visibleFlattenedSubtasks.slice(1).map((flatItem) => (
                      <TaskEditorSubtaskItem
                        key={getSortableItemKey(flatItem.id, flatItem.parentUid)}
                        task={flatItem}
                        depth={flatItem.depth - 1}
                        checkmarkColor={checkmarkColor}
                        useAccentColorForCheckboxes={useAccentColorForCheckboxes}
                        onToggleCollapsed={toggleTaskCollapsed}
                        updateTask={updateTask}
                        moveTaskToRecentlyDeleted={moveTaskToRecentlyDeleted}
                        isDragEnabled={anySubtaskDragEnabled}
                        readOnly={readOnly}
                      />
                    ))}
                  </SortableContext>

                  <DragOverlay dropAnimation={null}>
                    {activeDragSubtask ? (
                      <div
                        className="drag-overlay relative"
                        style={{
                          marginLeft: `${Math.max(0, targetSubtaskIndent - 1) * 24}px`,
                        }}
                      >
                        {targetSubtaskIndent !== subtaskOriginalIndentRef.current && (
                          <div className="bg-primary-500 text-primary-contrast absolute -top-6 left-2 rounded-sm px-2 py-0.5 text-xs whitespace-nowrap shadow-sm">
                            {targetSubtaskIndent > subtaskOriginalIndentRef.current
                              ? `→ Nest in ${truncateName(targetSubtaskParentName || 'parent')}`
                              : targetSubtaskIndent === 1
                                ? '← Move to top level'
                                : `← Move under ${truncateName(targetSubtaskParentName || 'parent')}`}
                          </div>
                        )}
                        <TaskEditorSubtaskItem
                          task={activeDragSubtask}
                          depth={0}
                          checkmarkColor={checkmarkColor}
                          useAccentColorForCheckboxes={useAccentColorForCheckboxes}
                          onToggleCollapsed={toggleTaskCollapsed}
                          updateTask={updateTask}
                          moveTaskToRecentlyDeleted={moveTaskToRecentlyDeleted}
                          isDragEnabled={false}
                          readOnly={readOnly}
                          isOverlay
                        />
                      </div>
                    ) : null}
                  </DragOverlay>
                </DndContext>
              </div>
            </div>
          )}

          {readOnly && childTasks.length === 0 ? (
            <TaskEditorEmptyState icon={<ListX className="h-4 w-4 shrink-0" />}>
              No subtasks
            </TaskEditorEmptyState>
          ) : !readOnly ? (
            // biome-ignore lint/a11y/noStaticElementInteractions: wrapper focuses the nested input when clicking its non-interactive area
            <div
              onMouseDown={(event: MouseEvent<HTMLDivElement>) => {
                const target = event.target as HTMLElement;
                if (target.closest('button') || target === newSubtaskInputRef.current) return;
                event.preventDefault();
                newSubtaskInputRef.current?.focus();
              }}
              className={`text-surface-400 focus-within:bg-surface-50 dark:text-surface-500 dark:focus-within:bg-surface-800/50 flex cursor-text items-center gap-2 py-2 pr-3 pl-3 transition-colors ${
                childTasks.length > 0 ? 'border-surface-200 dark:border-surface-700 border-t' : ''
              }`}
            >
              <label
                htmlFor="add-subtask-input"
                className="flex min-w-0 flex-1 cursor-text items-center gap-2"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <input
                  ref={newSubtaskInputRef}
                  id="add-subtask-input"
                  type="text"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={handleSubtaskKeyDown}
                  onBlur={handleSubtaskBlur}
                  placeholder="Add a subtask..."
                  aria-label="Add a subtask"
                  className="text-surface-700 placeholder:text-surface-400 dark:text-surface-300 dark:placeholder:text-surface-500 flex-1 bg-transparent text-sm outline-hidden"
                />
              </label>
              {hasNewSubtaskTitle ? (
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={handleCreateSubtaskFromInput}
                  aria-label="Add subtask"
                  className="text-surface-400 hover:bg-surface-100 hover:text-surface-600 focus-visible:ring-primary-ink dark:text-surface-500 dark:hover:bg-surface-800 dark:hover:text-surface-400 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <span className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
