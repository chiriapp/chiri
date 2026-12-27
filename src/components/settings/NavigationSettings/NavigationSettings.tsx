import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  type Modifier,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Cloud from 'lucide-react/icons/cloud';
import Filter from 'lucide-react/icons/filter';
import HardDrive from 'lucide-react/icons/hard-drive';
import Tags from 'lucide-react/icons/tags';
import { useCallback, useRef } from 'react';
import { Select } from '$components/Select';
import {
  type NavigationSectionConfig,
  NavigationSettingsSortableSection,
} from '$components/settings/NavigationSettings/NavigationSettingsSortableSection';
import { useSettingsStore } from '$context/settingsContext';
import { useFilters } from '$hooks/queries/useFilters';
import type { DefaultLaunchView, SidebarSectionKey } from '$types/settings/categories/navigation';

const SECTIONS: NavigationSectionConfig[] = [
  {
    key: 'filters',
    label: 'Filters',
    description: 'Saved filters in the sidebar',
    icon: <Filter className="h-4 w-4" />,
  },
  {
    key: 'local',
    label: 'Local',
    description: 'Local calendars in the sidebar',
    icon: <HardDrive className="h-4 w-4" />,
  },
  {
    key: 'accounts',
    label: 'Accounts',
    description: 'CalDAV accounts in the sidebar',
    icon: <Cloud className="h-4 w-4" />,
  },
  {
    key: 'tags',
    label: 'Tags',
    description: 'Tags in the sidebar',
    icon: <Tags className="h-4 w-4" />,
  },
];

const SECTION_MAP = new Map(SECTIONS.map((section) => [section.key, section]));

export const NavigationSettings = () => {
  const {
    defaultLaunchView,
    setDefaultLaunchView,
    showSidebarTaskCounts,
    setShowSidebarTaskCounts,
    sidebarSectionOrder,
    setSidebarSectionOrder,
    showLocalSection,
    setShowLocalSection,
    showAccountsSection,
    setShowAccountsSection,
    showFiltersSection,
    setShowFiltersSection,
    showTagsSection,
    setShowTagsSection,
  } = useSettingsStore();
  const { data: filters = [] } = useFilters();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const sidebarSectionsDragBoundsRef = useRef<HTMLDivElement>(null);
  const orderedSections = sidebarSectionOrder
    .map((key) => SECTION_MAP.get(key))
    .filter(Boolean) as NavigationSectionConfig[];

  const sectionVisibility: Record<SidebarSectionKey, boolean> = {
    filters: showFiltersSection,
    local: showLocalSection,
    accounts: showAccountsSection,
    tags: showTagsSection,
  };

  const toggleSection = (key: SidebarSectionKey, value: boolean) => {
    if (key === 'filters') {
      setShowFiltersSection(value);
    } else if (key === 'local') {
      setShowLocalSection(value);
    } else if (key === 'accounts') {
      setShowAccountsSection(value);
    } else {
      setShowTagsSection(value);
    }
  };

  const handleSectionDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const oldIndex = sidebarSectionOrder.indexOf(active.id as SidebarSectionKey);
    const newIndex = sidebarSectionOrder.indexOf(over.id as SidebarSectionKey);
    if (oldIndex === -1 || newIndex === -1) return;
    setSidebarSectionOrder(arrayMove(sidebarSectionOrder, oldIndex, newIndex));
  };

  const restrictSectionDragToSection = useCallback<Modifier>(({ draggingNodeRect, transform }) => {
    const bounds = sidebarSectionsDragBoundsRef.current?.getBoundingClientRect();
    if (!bounds || !draggingNodeRect) return transform;

    return {
      ...transform,
      x: Math.min(
        Math.max(transform.x, bounds.left - draggingNodeRect.left),
        bounds.right - draggingNodeRect.right,
      ),
      y: Math.min(
        Math.max(transform.y, bounds.top - draggingNodeRect.top),
        bounds.bottom - draggingNodeRect.bottom,
      ),
    };
  }, []);

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">Navigation</h3>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label
          htmlFor="default-launch-view"
          className="flex items-center justify-between gap-4 p-4"
        >
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Default view on launch</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Choose what opens when Chiri starts
            </p>
          </div>
          <Select
            id="default-launch-view"
            value={defaultLaunchView}
            onChange={(event) => setDefaultLaunchView(event.target.value as DefaultLaunchView)}
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
          >
            <option value="last-view">Last view</option>
            <optgroup label="Views">
              <option value="all-tasks">All Tasks</option>
              <option value="recently-deleted">Recently Deleted</option>
            </optgroup>
            {filters.length > 0 && (
              <optgroup label="Filters">
                {filters.map((filter) => (
                  <option key={filter.id} value={`filter:${filter.id}`}>
                    {filter.name}
                  </option>
                ))}
              </optgroup>
            )}
          </Select>
        </label>

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <label className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Task counts</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Show counts next to items in the sidebar
            </p>
          </div>
          <input
            type="checkbox"
            checked={showSidebarTaskCounts}
            onChange={(e) => setShowSidebarTaskCounts(e.target.checked)}
            className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
          />
        </label>
      </div>

      <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">
        Sidebar sections
      </h4>

      <div
        ref={sidebarSectionsDragBoundsRef}
        className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white"
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictSectionDragToSection]}
          onDragEnd={handleSectionDragEnd}
        >
          <SortableContext items={sidebarSectionOrder} strategy={verticalListSortingStrategy}>
            {orderedSections.map((section, index) => (
              <NavigationSettingsSortableSection
                key={section.key}
                section={section}
                showBorder={index > 0}
                checked={sectionVisibility[section.key]}
                onToggle={toggleSection}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};
