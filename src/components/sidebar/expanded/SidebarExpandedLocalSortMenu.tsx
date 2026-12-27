import ChevronRight from 'lucide-react/icons/chevron-right';
import type { RefObject } from 'react';
import { FloatingDropdownFrame } from '$components/FloatingDropdownFrame';
import { HoverFlyout, HoverFlyoutGroup } from '$components/HoverFlyout';
import { SidebarExpandedSortDirectionButton } from '$components/sidebar/expanded/SidebarExpandedSortDirectionButton';
import { LOCAL_CALENDAR_SORT_OPTIONS } from '$constants';
import { useSetCalendarSortConfig } from '$hooks/queries/useUIState';
import type { CalendarSortConfig } from '$types/sort';

interface SidebarLocalSortMenuProps {
  anchorRef: RefObject<HTMLElement | null>;
  calendarSortConfig: CalendarSortConfig;
  onClose: () => void;
}

export const SidebarExpandedLocalSortMenu = ({
  anchorRef,
  calendarSortConfig,
  onClose,
}: SidebarLocalSortMenuProps) => {
  const setCalendarSortConfigMutation = useSetCalendarSortConfig();

  const handleSortModeChange = (mode: CalendarSortConfig['mode']) => {
    setCalendarSortConfigMutation.mutate({ ...calendarSortConfig, mode });
  };

  const toggleSortDirection = () => {
    setCalendarSortConfigMutation.mutate({
      ...calendarSortConfig,
      direction: calendarSortConfig.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  return (
    <FloatingDropdownFrame
      anchorRef={anchorRef}
      onClose={onClose}
      dropdownClassName="z-50 min-w-60"
      fallbackWidth={240}
      dataAttribute="data-context-menu-content"
    >
      <div className="space-y-1 px-3 py-2">
        <div className="text-surface-500 dark:text-surface-400 pt-1 pb-1 text-sm font-medium">
          Local Calendars
        </div>

        <HoverFlyoutGroup>
          <button
            type="button"
            className="text-surface-700 hover:bg-surface-100 focus-visible:ring-primary-ink dark:text-surface-300 dark:hover:bg-surface-700 -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
          >
            <span>Sort By</span>
            <div className="flex min-w-0 items-center gap-2">
              <span className="text-surface-500 dark:text-surface-400 truncate text-xs">
                {
                  LOCAL_CALENDAR_SORT_OPTIONS.find(
                    (option) => option.value === calendarSortConfig.mode,
                  )?.label
                }
              </span>
              <ChevronRight className="text-surface-400 h-4 w-4 shrink-0" />
            </div>
          </button>

          <HoverFlyout side="right" gap={8}>
            <div className="text-surface-500 dark:text-surface-400 flex items-center justify-between px-3 pb-1 text-sm font-medium">
              <span>Sort By</span>
              <SidebarExpandedSortDirectionButton
                direction={calendarSortConfig.direction}
                disabled={calendarSortConfig.mode === 'manual'}
                onToggle={toggleSortDirection}
              />
            </div>
            <div className="space-y-1 px-1">
              {LOCAL_CALENDAR_SORT_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => handleSortModeChange(option.value)}
                  className={`focus-visible:ring-primary-ink flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset ${
                    calendarSortConfig.mode === option.value
                      ? 'bg-surface-200 text-surface-900 dark:bg-surface-700 dark:text-surface-100'
                      : 'text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700'
                  }`}
                >
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </HoverFlyout>
        </HoverFlyoutGroup>
      </div>
    </FloatingDropdownFrame>
  );
};
