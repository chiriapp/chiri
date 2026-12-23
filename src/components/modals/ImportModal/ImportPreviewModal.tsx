import { useState } from 'react';
import { ModalWrapper } from '$components/ModalWrapper';
import { ImportPreviewTaskRow } from '$components/modals/ImportModal/ImportPreviewTaskRow';
import { useSettingsStore } from '$context/settingsContext';
import { useColorPresets } from '$hooks/ui/useColorPresets';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import { getAllTags } from '$lib/store/tags';
import type { Calendar } from '$types/calendar';
import type { Tag } from '$types/tag';
import type { ParsedTaskWithStatus } from '$types/task/import';
import { getContrastTextColor } from '$utils/color';
import { generateTagColor } from '$utils/color/tag';
import { pluralize, splitCategoryNames } from '$utils/misc';

interface ImportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: ParsedTaskWithStatus[];
  selectedCalendar: Calendar | undefined;
}

export const ImportPreviewModal = ({
  isOpen,
  onClose,
  tasks,
  selectedCalendar,
}: ImportPreviewModalProps) => {
  const [collapsedTaskUids, setCollapsedTaskUids] = useState<Set<string>>(new Set());
  const {
    dateFormat,
    useAccentColorForCheckboxes,
    showTaskDescriptions,
    taskBadgeVisibility,
    taskBadgeOrder,
  } = useSettingsStore();
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const colorPresets = useColorPresets();
  const checkmarkColor = getContrastTextColor(resolvedAccentColor);
  const selectedCalendarColor = selectedCalendar?.color
    ? resolveAccent(selectedCalendar.color)
    : resolvedAccentColor;
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const now = new Date();

  const tasksByUid = new Map<string, ParsedTaskWithStatus>();
  for (const task of tasks) {
    if (task.uid) tasksByUid.set(task.uid, task);
  }

  const existingTags = getAllTags();
  const tagsById = new Map<string, Tag>(existingTags.map((tag) => [tag.id, tag]));
  const existingTagsByName = new Map(existingTags.map((tag) => [tag.name.toLowerCase(), tag]));
  const categoryTagsByName = new Map<string, Tag>();
  for (const task of tasks) {
    for (const name of splitCategoryNames(task.categoryId)) {
      const key = name.toLowerCase();
      if (categoryTagsByName.has(key)) continue;
      categoryTagsByName.set(
        key,
        existingTagsByName.get(key) ?? {
          id: `preview-category-${key}`,
          name,
          color: generateTagColor(name, colorPresets),
          sortOrder: 0,
        },
      );
    }
  }
  const childStatsByParentUid = new Map<string, { completed: number; total: number }>();
  for (const task of tasks) {
    if (!task.parentUid) continue;
    const stats = childStatsByParentUid.get(task.parentUid) ?? { completed: 0, total: 0 };
    stats.total += 1;
    if (task.status === 'completed' || task.status === 'cancelled' || task.completed) {
      stats.completed += 1;
    }
    childStatsByParentUid.set(task.parentUid, stats);
  }

  const isHiddenByCollapsedParent = (task: ParsedTaskWithStatus) => {
    let parentUid = task.parentUid;
    const seen = new Set<string>();
    while (parentUid && !seen.has(parentUid)) {
      if (collapsedTaskUids.has(parentUid)) return true;
      seen.add(parentUid);
      parentUid = tasksByUid.get(parentUid)?.parentUid;
    }
    return false;
  };

  const visibleTasks = tasks.filter((task) => !isHiddenByCollapsedParent(task));

  const toggleSubtasks = (uid: string) => {
    setCollapsedTaskUids((current) => {
      const next = new Set(current);
      if (next.has(uid)) {
        next.delete(uid);
      } else {
        next.add(uid);
      }
      return next;
    });
  };

  const description = [
    `${tasks.length} ${pluralize(tasks.length, 'task')} ready to import${
      selectedCalendar ? ` to ${selectedCalendar.displayName}` : ''
    }`,
    completedCount > 0 ? `${completedCount} completed, ${pendingCount} pending` : 'All pending',
  ].join(' · ');

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Preview tasks"
      description={description}
      zIndex="z-70"
      className="h-128 max-h-[75vh] max-w-2xl"
    >
      <div className="space-y-2">
        {visibleTasks.map((task, index) => (
          <ImportPreviewTaskRow
            key={task.uid || `task-${index}`}
            task={task}
            tasksByUid={tasksByUid}
            childStatsByParentUid={childStatsByParentUid}
            tagsById={tagsById}
            categoryTagsByName={categoryTagsByName}
            selectedCalendar={selectedCalendar}
            selectedCalendarColor={selectedCalendarColor}
            dateFormat={dateFormat}
            showTaskDescriptions={showTaskDescriptions}
            taskBadgeVisibility={taskBadgeVisibility}
            taskBadgeOrder={taskBadgeOrder}
            checkmarkColor={checkmarkColor}
            useAccentColorForCheckboxes={useAccentColorForCheckboxes}
            now={now}
            isCollapsed={task.uid ? collapsedTaskUids.has(task.uid) : false}
            onToggleSubtasks={task.uid ? () => toggleSubtasks(task.uid as string) : undefined}
          />
        ))}
      </div>
    </ModalWrapper>
  );
};
