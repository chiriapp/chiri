import AlignLeft from 'lucide-react/icons/align-left';
import FileX from 'lucide-react/icons/file-x';
import { useEffect, useRef } from 'react';
import { ComposedTextarea } from '$components/ComposedTextarea';
import { TaskEditorEmptyState } from '$components/taskEditor/TaskEditorEmptyState';
import { useDebouncedTaskUpdate } from '$hooks/ui/useDebouncedTaskUpdate';
import { filterCalDavDescription } from '$lib/ical/vtodo';
import type { Task } from '$types/task/model';

interface DescriptionProps {
  task: Task;
  readOnly?: boolean;
}

export const TaskEditorDescription = ({ task, readOnly = false }: DescriptionProps) => {
  const [pendingDescription, updatePendingDescription] = useDebouncedTaskUpdate(
    task.id,
    'description',
    task.description ?? '',
  );

  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const description = filterCalDavDescription(pendingDescription);

  // auto-resize the description textarea based on its content
  useEffect(() => {
    const textarea = descriptionRef.current;
    if (!textarea) return;
    // skip if DOM value has not reflected the latest state yet
    if (textarea.value !== description) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [description]);

  const handleDescriptionChange = (value: string, cursorPos?: number | null) => {
    updatePendingDescription(value);
    requestAnimationFrame(() => {
      if (descriptionRef.current && cursorPos !== null && cursorPos !== undefined) {
        descriptionRef.current.setSelectionRange(cursorPos, cursorPos);
      }
    });
  };

  return (
    <div>
      <label
        htmlFor={readOnly ? undefined : 'task-description'}
        className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium"
      >
        <AlignLeft className="h-4 w-4" />
        Description
      </label>
      {readOnly ? (
        description ? (
          <div className="selectable bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-surface-300 min-h-24 w-full cursor-not-allowed rounded-lg border border-transparent px-3 py-2 text-sm whitespace-pre-wrap">
            {description}
          </div>
        ) : (
          <TaskEditorEmptyState icon={<FileX className="h-4 w-4 shrink-0" />}>
            No description
          </TaskEditorEmptyState>
        )
      ) : (
        <ComposedTextarea
          ref={descriptionRef}
          id="task-description"
          value={description}
          onChange={handleDescriptionChange}
          placeholder="Add a description..."
          rows={4}
          className="bg-surface-100 text-surface-700 focus:border-primary-ink dark:bg-surface-800 dark:text-surface-300 dark:focus:bg-surface-800 w-full resize-none overflow-hidden rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
        />
      )}
    </div>
  );
};
