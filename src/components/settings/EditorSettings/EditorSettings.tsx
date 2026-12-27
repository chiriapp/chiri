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
import Activity from 'lucide-react/icons/activity';
import AlignLeft from 'lucide-react/icons/align-left';
import Bell from 'lucide-react/icons/bell';
import CalendarClock from 'lucide-react/icons/calendar-clock';
import CheckCircle2 from 'lucide-react/icons/check-circle-2';
import Flag from 'lucide-react/icons/flag';
import FolderSync from 'lucide-react/icons/folder-sync';
import Link from 'lucide-react/icons/link';
import RefreshCw from 'lucide-react/icons/refresh-cw';
import RotateCcw from 'lucide-react/icons/rotate-ccw';
import Tag from 'lucide-react/icons/tag';
import Timer from 'lucide-react/icons/timer';
import { useCallback, useRef } from 'react';
import {
  EditorSettingsSortableFields,
  type FieldConfig,
} from '$components/settings/EditorSettings/EditorSettingsSortableFields';
import { useSettingsStore } from '$context/settingsContext';
import { defaultState } from '$context/settingsDefaults';
import type { EditorFieldKey } from '$types/settings/categories/editor';

const FIELDS: FieldConfig[] = [
  {
    key: 'status',
    label: 'Status',
    description: 'Status buttons for the task',
    icon: <Activity className="h-4 w-4" />,
  },
  {
    key: 'progress',
    label: 'Progress',
    description: 'Progress slider for the task',
    icon: <Timer className="h-4 w-4" />,
  },
  {
    key: 'description',
    label: 'Description',
    description: 'Free-text notes for the task',
    icon: <AlignLeft className="h-4 w-4" />,
  },
  {
    key: 'url',
    label: 'URL',
    description: 'Link associated with the task',
    icon: <Link className="h-4 w-4" />,
  },
  {
    key: 'dates',
    label: 'Dates',
    description: 'Start date and due date pickers',
    icon: <CalendarClock className="h-4 w-4" />,
  },
  {
    key: 'repeat',
    label: 'Repeat',
    description: 'Repeat options for the task',
    icon: <RefreshCw className="h-4 w-4" />,
  },
  {
    key: 'priority',
    label: 'Priority',
    description: 'Low, medium, high, or none',
    icon: <Flag className="h-4 w-4" />,
  },
  {
    key: 'calendar',
    label: 'Calendar',
    description: 'Which calendar the task belongs to',
    icon: <FolderSync className="h-4 w-4" />,
  },
  {
    key: 'tags',
    label: 'Tags',
    description: 'Labels attached to the task',
    icon: <Tag className="h-4 w-4" />,
  },
  {
    key: 'reminders',
    label: 'Reminders',
    description: 'Scheduled notifications for the task',
    icon: <Bell className="h-4 w-4" />,
  },
  {
    key: 'subtasks',
    label: 'Subtasks',
    description: 'Nested child tasks',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
];

const FIELD_MAP = new Map(FIELDS.map((field) => [field.key, field]));

export const EditorSettings = () => {
  const { editorFieldVisibility, editorFieldOrder, setEditorFieldVisibility, setEditorFieldOrder } =
    useSettingsStore();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const editorFieldsDragBoundsRef = useRef<HTMLDivElement>(null);
  const orderedFields = editorFieldOrder
    .map((key) => FIELD_MAP.get(key))
    .filter(Boolean) as FieldConfig[];

  const toggle = (key: EditorFieldKey, value: boolean) => {
    setEditorFieldVisibility({ ...editorFieldVisibility, [key]: value });
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const oldIndex = editorFieldOrder.indexOf(active.id as EditorFieldKey);
    const newIndex = editorFieldOrder.indexOf(over.id as EditorFieldKey);
    if (oldIndex === -1 || newIndex === -1) return;
    setEditorFieldOrder(arrayMove(editorFieldOrder, oldIndex, newIndex));
  };

  const restrictEditorFieldDragToSection = useCallback<Modifier>(
    ({ draggingNodeRect, transform }) => {
      const bounds = editorFieldsDragBoundsRef.current?.getBoundingClientRect();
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
    },
    [],
  );

  const handleReset = () => {
    setEditorFieldVisibility(defaultState.editorFieldVisibility);
    setEditorFieldOrder(defaultState.editorFieldOrder);
  };

  const hasChanged =
    FIELDS.some(
      ({ key }) => editorFieldVisibility[key] !== defaultState.editorFieldVisibility[key],
    ) ||
    editorFieldOrder.length !== defaultState.editorFieldOrder.length ||
    editorFieldOrder.some((key, index) => key !== defaultState.editorFieldOrder[index]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">Editor</h3>
        {hasChanged && (
          <button
            type="button"
            onClick={handleReset}
            className="text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 inline-flex items-center gap-1 text-xs outline-hidden transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div
        ref={editorFieldsDragBoundsRef}
        className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white"
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictEditorFieldDragToSection]}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={editorFieldOrder} strategy={verticalListSortingStrategy}>
            {orderedFields.map((field, index) => (
              <EditorSettingsSortableFields
                key={field.key}
                field={field}
                showBorder={index > 0}
                checked={editorFieldVisibility[field.key]}
                onToggle={toggle}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};
