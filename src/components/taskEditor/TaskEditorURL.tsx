import { openUrl } from '@tauri-apps/plugin-opener';
import ExternalLink from 'lucide-react/icons/external-link';
import Link from 'lucide-react/icons/link';
import Unlink from 'lucide-react/icons/unlink';
import { useEffect, useRef } from 'react';
import { ComposedTextarea } from '$components/ComposedTextarea';
import { TaskEditorEmptyState } from '$components/taskEditor/TaskEditorEmptyState';
import { useDebouncedTaskUpdate } from '$hooks/ui/useDebouncedTaskUpdate';
import type { Task } from '$types/task/model';

interface URLProps {
  task: Task;
  readOnly?: boolean;
}

export const TaskEditorURL = ({ task, readOnly = false }: URLProps) => {
  const [pendingUrl, updatePendingUrl] = useDebouncedTaskUpdate(task.id, 'url', task.url ?? '');

  const urlRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = urlRef.current;
    if (!textarea) return;
    // skip if DOM value has not reflected the latest state yet
    if (textarea.value !== pendingUrl) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [pendingUrl]);

  const handleUrlChange = (value: string, cursorPos?: number | null) => {
    updatePendingUrl(value);
    requestAnimationFrame(() => {
      if (urlRef.current && cursorPos !== null && cursorPos !== undefined) {
        urlRef.current.setSelectionRange(cursorPos, cursorPos);
      }
    });
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label
          htmlFor={readOnly ? undefined : 'task-url'}
          className="text-surface-600 dark:text-surface-400 flex items-center gap-2 text-sm font-medium"
        >
          <Link className="h-4 w-4" />
          URL
        </label>
        {pendingUrl && (
          <button
            type="button"
            onClick={() => openUrl(pendingUrl)}
            className="text-primary-ink hover:text-primary-ink focus-visible:ring-primary-ink dark:hover:text-primary-300 flex items-center gap-1 rounded-sm text-xs outline-hidden transition-colors focus-visible:ring-2"
            aria-label="Open URL in browser"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open
          </button>
        )}
      </div>
      {readOnly ? (
        pendingUrl ? (
          <div className="selectable bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-surface-300 w-full cursor-not-allowed rounded-lg border border-transparent px-3 py-2.5 text-sm wrap-break-word whitespace-pre-wrap">
            {pendingUrl}
          </div>
        ) : (
          <TaskEditorEmptyState icon={<Unlink className="h-4 w-4 shrink-0" />}>
            No URL
          </TaskEditorEmptyState>
        )
      ) : (
        <ComposedTextarea
          ref={urlRef}
          id="task-url"
          value={pendingUrl}
          onChange={handleUrlChange}
          placeholder="https://example.com"
          rows={1}
          className="bg-surface-100 text-surface-700 focus:border-primary-ink dark:bg-surface-800 dark:text-surface-300 dark:focus:bg-surface-800 max-h-24 w-full resize-none overflow-hidden rounded-lg border border-transparent px-3 py-2.5 text-sm transition-colors focus:bg-white focus:outline-hidden"
        />
      )}
    </div>
  );
};
