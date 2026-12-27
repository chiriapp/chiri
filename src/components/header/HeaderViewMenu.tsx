import ChevronRight from 'lucide-react/icons/chevron-right';
import SlidersHorizontal from 'lucide-react/icons/sliders-horizontal';
import { useRef, useState } from 'react';
import { FloatingDropdownFrame } from '$components/FloatingDropdownFrame';
import { HoverFlyout, HoverFlyoutGroup } from '$components/HoverFlyout';
import { SortDirectionButton } from '$components/header/SortDirectionButton';
import { SortOptionButton } from '$components/header/SortOptionsButton';
import { TaskGroupOptionButton } from '$components/header/TaskGroupOptionButton';
import { ViewMenuCheckbox } from '$components/header/ViewMenuCheckbox';
import { Tooltip } from '$components/Tooltip';
import { SORT_OPTIONS, TASK_GROUP_OPTIONS } from '$constants';
import type { SortConfig, SortMode, TaskGroupConfig, TaskGroupMode } from '$types/sort';

interface HeaderViewMenuProps {
  isAnyModalOpen: boolean;
  sortConfig: SortConfig;
  taskGroupConfig: TaskGroupConfig;
  activeCalendarId?: string | null;
  showCompletedTasks: boolean;
  showUnstartedTasks: boolean;
  moveCompletedTasksToBottom: boolean;
  onShowCompletedTasksChange: () => void;
  onShowUnstartedTasksChange: () => void;
  onMoveCompletedTasksToBottomChange: () => void;
  onSortDirectionToggle: () => void;
  onSortChange: (mode: SortMode) => void;
  onTaskGroupDirectionToggle: () => void;
  onTaskGroupChange: (mode: TaskGroupMode) => void;
}

export const HeaderViewMenu = ({
  isAnyModalOpen,
  sortConfig,
  taskGroupConfig,
  activeCalendarId = null,
  showCompletedTasks,
  showUnstartedTasks,
  moveCompletedTasksToBottom,
  onShowCompletedTasksChange,
  onShowUnstartedTasksChange,
  onMoveCompletedTasksToBottomChange,
  onSortDirectionToggle,
  onSortChange,
  onTaskGroupDirectionToggle,
  onTaskGroupChange,
}: HeaderViewMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  return (
    <div className="relative">
      <Tooltip content="View options" position="bottom">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="View options"
          className={`focus-visible:ring-primary-ink flex h-9 w-9 items-center justify-center rounded-lg border border-transparent outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset ${
            isOpen
              ? 'bg-surface-200 text-surface-700 dark:bg-surface-600 dark:text-surface-200'
              : `text-surface-600 dark:text-surface-400 ${!isAnyModalOpen ? 'hover:bg-surface-100 dark:hover:bg-surface-700' : ''}`
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </Tooltip>

      {isOpen && (
        <FloatingDropdownFrame
          anchorRef={buttonRef}
          onClose={() => setIsOpen(false)}
          dropdownClassName="z-50 min-w-60"
          dataAttribute="data-context-menu-content"
        >
          <div className="border-surface-300 dark:border-surface-700 border-b px-3 py-2">
            <div className="text-surface-500 dark:text-surface-400 pt-1 pb-1 text-sm font-medium">
              View
            </div>
            <ViewMenuCheckbox
              label="Show completed"
              checked={showCompletedTasks}
              onClick={onShowCompletedTasksChange}
            />
            <ViewMenuCheckbox
              label="Show unstarted"
              checked={showUnstartedTasks}
              onClick={onShowUnstartedTasksChange}
            />
            <ViewMenuCheckbox
              label="Move completed tasks to bottom"
              checked={moveCompletedTasksToBottom}
              disabled={!showCompletedTasks}
              onClick={onMoveCompletedTasksToBottomChange}
            />
          </div>

          <div className="space-y-1 px-3 py-2">
            <div className="text-surface-500 dark:text-surface-400 pt-1 pb-1 text-sm font-medium">
              Tasks
            </div>

            <HoverFlyoutGroup>
              <button
                type="button"
                className="text-surface-700 hover:bg-surface-100 focus-visible:ring-primary-ink dark:text-surface-300 dark:hover:bg-surface-700 -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
              >
                <span>Sort By</span>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-surface-500 dark:text-surface-400 truncate text-xs">
                    {SORT_OPTIONS.find((option) => option.value === sortConfig.mode)?.label}
                  </span>
                  <ChevronRight className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
                </div>
              </button>

              <HoverFlyout side="left" gap={8} minWidthClassName="min-w-52">
                <div className="text-surface-500 dark:text-surface-400 flex items-center justify-between px-3 pb-1 text-sm font-medium">
                  <span>Sort By</span>
                  <SortDirectionButton
                    direction={sortConfig.direction}
                    disabled={sortConfig.mode === 'manual'}
                    disabledLabel="Sort direction isn't used with manual sorting"
                    onToggle={onSortDirectionToggle}
                  />
                </div>
                <div className="space-y-1 px-1">
                  {SORT_OPTIONS.map((option) => (
                    <SortOptionButton
                      key={option.value}
                      option={option}
                      isActive={sortConfig.mode === option.value}
                      onClick={() => onSortChange(option.value)}
                    />
                  ))}
                </div>
              </HoverFlyout>
            </HoverFlyoutGroup>

            <HoverFlyoutGroup>
              <button
                type="button"
                className="text-surface-700 hover:bg-surface-100 focus-visible:ring-primary-ink dark:text-surface-300 dark:hover:bg-surface-700 -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
              >
                <span>Group By</span>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-surface-500 dark:text-surface-400 truncate text-xs">
                    {
                      TASK_GROUP_OPTIONS.find((option) => option.value === taskGroupConfig.mode)
                        ?.label
                    }
                  </span>
                  <ChevronRight className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
                </div>
              </button>

              <HoverFlyout side="left" gap={8} minWidthClassName="min-w-52">
                <div className="text-surface-500 dark:text-surface-400 flex items-center justify-between px-3 pb-1 text-sm font-medium">
                  Group By
                  <SortDirectionButton
                    direction={taskGroupConfig.direction}
                    disabled={taskGroupConfig.mode === 'none' || activeCalendarId !== null}
                    disabledLabel={
                      activeCalendarId !== null
                        ? 'Unavailable while viewing a calendar'
                        : 'Grouping is off'
                    }
                    onToggle={onTaskGroupDirectionToggle}
                  />
                </div>
                <div className="space-y-1 px-1">
                  {TASK_GROUP_OPTIONS.map((option) => (
                    <TaskGroupOptionButton
                      key={option.value}
                      option={option}
                      isActive={taskGroupConfig.mode === option.value}
                      disabled={option.value === 'calendar' && activeCalendarId !== null}
                      disabledReason="Unavailable while viewing a calendar"
                      onClick={() => onTaskGroupChange(option.value)}
                    />
                  ))}
                </div>
              </HoverFlyout>
            </HoverFlyoutGroup>
          </div>
        </FloatingDropdownFrame>
      )}
    </div>
  );
};
